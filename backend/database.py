"""
Database layer — asyncpg connection pool + schema introspection.

All interactions with the PostgreSQL database go through this module.
Only SELECT queries are permitted — the execute_query function
validates this before running.
"""

from __future__ import annotations

import os
import re
import logging
from typing import Any, Dict, List, Optional, Tuple

import asyncpg
import logfire
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

# ── Module-level pool ─────────────────────────────────────
_pool: Optional[asyncpg.Pool] = None

DB_SCHEMA = os.getenv("DB_SCHEMA", "sap_sap")

# Connection params (individual to avoid URL-encoding issues with special chars)
DB_HOST = os.getenv("DB_HOST", "4.240.80.20")
DB_PORT = int(os.getenv("DB_PORT", "5432"))
DB_USER = os.getenv("DB_USER", "postgres_admin")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME = os.getenv("DB_NAME", "stagging_db")


async def init_pool() -> asyncpg.Pool:
    """Create the asyncpg connection pool (called once at startup)."""
    global _pool
    try:
        _pool = await asyncpg.create_pool(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME,
            min_size=2,
            max_size=10,
            command_timeout=30,
            server_settings={"search_path": DB_SCHEMA},
        )
        logfire.info("db_pool_created", host=DB_HOST, db=DB_NAME)
        logger.info(f"✅  DB pool connected to {DB_HOST}:{DB_PORT}/{DB_NAME}")
    except Exception as exc:
        logger.error(f"❌  DB pool creation failed: {exc}")
        _pool = None
        # Don't crash — let the app start and report DB-down status
    return _pool


async def close_pool() -> None:
    """Gracefully close the pool."""
    global _pool
    if _pool:
        await _pool.close()
        _pool = None
        logfire.info("db_pool_closed")


def get_pool() -> asyncpg.Pool:
    """Return the live pool (raises if not initialised)."""
    if _pool is None:
        raise RuntimeError("Database pool not initialised — call init_pool() first")
    return _pool


# ═══════════════════════════════════════════════════════════
# SCHEMA INTROSPECTION
# ═══════════════════════════════════════════════════════════


async def get_schema_as_text() -> str:
    """
    Auto-introspect ALL tables + columns from information_schema
    and return a DDL-style text block the LLM can understand.
    """
    pool = get_pool()
    with logfire.span("db.get_schema_as_text"):
        query = """
            SELECT
                c.table_name,
                c.column_name,
                c.data_type,
                c.character_maximum_length,
                c.numeric_precision,
                c.is_nullable,
                c.column_default,
                tc.constraint_type
            FROM information_schema.columns c
            LEFT JOIN information_schema.key_column_usage kcu
                ON  kcu.table_schema = c.table_schema
                AND kcu.table_name   = c.table_name
                AND kcu.column_name  = c.column_name
            LEFT JOIN information_schema.table_constraints tc
                ON  tc.table_schema    = kcu.table_schema
                AND tc.table_name      = kcu.table_name
                AND tc.constraint_name = kcu.constraint_name
                AND tc.constraint_type = 'PRIMARY KEY'
            WHERE c.table_schema = $1
            ORDER BY c.table_name, c.ordinal_position
        """
        rows = await pool.fetch(query, DB_SCHEMA)

        # Group by table
        tables: Dict[str, List[str]] = {}
        for r in rows:
            tname = r["table_name"]
            col_parts = [f'  "{r["column_name"]}"']

            dtype = r["data_type"].upper()
            if r["character_maximum_length"]:
                dtype += f'({r["character_maximum_length"]})'
            elif r["numeric_precision"]:
                dtype += f'({r["numeric_precision"]})'
            col_parts.append(dtype)

            if r["constraint_type"] == "PRIMARY KEY":
                col_parts.append("PRIMARY KEY")
            if r["is_nullable"] == "NO":
                col_parts.append("NOT NULL")

            tables.setdefault(tname, []).append(" ".join(col_parts))

        # Format as pseudo-DDL
        ddl_lines: List[str] = []
        for tname in sorted(tables):
            ddl_lines.append(f'CREATE TABLE {DB_SCHEMA}."{tname}" (')
            ddl_lines.append(",\n".join(tables[tname]))
            ddl_lines.append(");\n")

        schema_text = "\n".join(ddl_lines)
        logfire.info("schema_introspected", tables=len(tables), chars=len(schema_text))
        return schema_text


async def get_table_list() -> List[Dict[str, Any]]:
    """Return list of tables with row-count estimates."""
    pool = get_pool()
    with logfire.span("db.get_table_list"):
        query = """
            SELECT
                t.table_name,
                COALESCE(s.n_live_tup, 0) AS row_count,
                pg_total_relation_size(
                    quote_ident($1) || '.' || quote_ident(t.table_name)
                ) AS size_bytes
            FROM information_schema.tables t
            LEFT JOIN pg_stat_user_tables s
                ON s.schemaname = t.table_schema
                AND s.relname   = t.table_name
            WHERE t.table_schema = $1
                AND t.table_type = 'BASE TABLE'
            ORDER BY COALESCE(s.n_live_tup, 0) DESC
        """
        rows = await pool.fetch(query, DB_SCHEMA)
        return [dict(r) for r in rows]


async def get_table_columns(table_name: str) -> List[Dict[str, Any]]:
    """Return columns for a specific table."""
    pool = get_pool()
    with logfire.span("db.get_table_columns", table=table_name):
        query = """
            SELECT
                c.column_name,
                c.data_type,
                c.character_maximum_length,
                c.numeric_precision,
                c.is_nullable,
                c.column_default,
                CASE WHEN tc.constraint_type = 'PRIMARY KEY'
                     THEN true ELSE false END AS is_primary_key
            FROM information_schema.columns c
            LEFT JOIN information_schema.key_column_usage kcu
                ON  kcu.table_schema = c.table_schema
                AND kcu.table_name   = c.table_name
                AND kcu.column_name  = c.column_name
            LEFT JOIN information_schema.table_constraints tc
                ON  tc.table_schema    = kcu.table_schema
                AND tc.table_name      = kcu.table_name
                AND tc.constraint_name = kcu.constraint_name
                AND tc.constraint_type = 'PRIMARY KEY'
            WHERE c.table_schema = $1
              AND c.table_name   = $2
            ORDER BY c.ordinal_position
        """
        rows = await pool.fetch(query, DB_SCHEMA, table_name)
        return [dict(r) for r in rows]


async def get_sample_rows(
    table_name: str, limit: int = 10
) -> Tuple[List[Dict[str, Any]], List[str]]:
    """Return sample rows from any table (safe read-only)."""
    pool = get_pool()
    safe_name = f'{DB_SCHEMA}."{table_name}"'
    with logfire.span("db.get_sample_rows", table=table_name):
        query = f"SELECT * FROM {safe_name} LIMIT {int(limit)}"
        rows = await pool.fetch(query)
        if not rows:
            return [], []
        columns = list(rows[0].keys())
        return [dict(r) for r in rows], columns


# ═══════════════════════════════════════════════════════════
# QUERY EXECUTION (READ-ONLY)
# ═══════════════════════════════════════════════════════════

_FORBIDDEN_PATTERN = re.compile(
    r"\b(INSERT|UPDATE|DELETE|DROP|TRUNCATE|ALTER|CREATE|GRANT|REVOKE|EXEC)\b",
    re.IGNORECASE,
)


async def execute_query(
    sql: str,
) -> Tuple[List[Dict[str, Any]], List[str], int]:
    """
    Execute a SELECT query and return (rows, columns, count).

    Safety: rejects any query containing mutation keywords.
    """
    pool = get_pool()

    # Safety gate
    if _FORBIDDEN_PATTERN.search(sql):
        raise ValueError(
            "Only SELECT queries are allowed. "
            "Detected a forbidden keyword in the query."
        )

    with logfire.span("db.execute_query", sql_preview=sql[:120]):
        try:
            rows = await pool.fetch(sql)
        except Exception:
            logger.exception("SQL execution error")
            raise

        if not rows:
            return [], [], 0

        columns = list(rows[0].keys())
        data = []
        for r in rows:
            row_dict = {}
            for k, v in dict(r).items():
                # Make every value JSON-serializable
                if isinstance(v, (bytes, bytearray, memoryview)):
                    row_dict[k] = (
                        v.hex() if isinstance(v, (bytes, bytearray)) else bytes(v).hex()
                    )
                else:
                    row_dict[k] = v
                try:
                    import json as _json

                    _json.dumps(row_dict[k])
                except (TypeError, ValueError):
                    row_dict[k] = str(v)
            data.append(row_dict)

        logfire.info("query_executed", rows=len(data))
        return data, columns, len(data)


# ═══════════════════════════════════════════════════════════
# DASHBOARD OVERVIEW STATS
# ═══════════════════════════════════════════════════════════


async def get_overview_stats() -> Dict[str, Any]:
    """Aggregate stats for the Overview dashboard page."""
    pool = get_pool()
    with logfire.span("db.get_overview_stats"):
        # Table count
        tc = await pool.fetchval(
            "SELECT COUNT(*) FROM information_schema.tables "
            "WHERE table_schema = $1 AND table_type = 'BASE TABLE'",
            DB_SCHEMA,
        )

        # Total rows (from pg_stat estimates)
        tr = await pool.fetchval(
            "SELECT COALESCE(SUM(n_live_tup), 0) "
            "FROM pg_stat_user_tables WHERE schemaname = $1",
            DB_SCHEMA,
        )

        # Database size
        ds = await pool.fetchval(
            "SELECT pg_size_pretty(pg_database_size(current_database()))"
        )

        # Top 10 tables by row count
        top = await pool.fetch(
            "SELECT relname AS table_name, n_live_tup AS row_count "
            "FROM pg_stat_user_tables WHERE schemaname = $1 "
            "ORDER BY n_live_tup DESC LIMIT 10",
            DB_SCHEMA,
        )

        return {
            "table_count": int(tc) if tc is not None else 0,
            "total_rows": int(tr) if tr is not None else 0,
            "database_size": ds or "N/A",
            "schema_name": DB_SCHEMA,
            "connection_status": "connected",
            "top_tables": [dict(r) for r in top],
        }


async def check_health() -> Dict[str, Any]:
    """Quick health check — ping the pool."""
    try:
        pool = get_pool()
        await pool.fetchval("SELECT 1")
        return {"db_connected": True, "error": None}
    except Exception as exc:
        return {"db_connected": False, "error": str(exc)}
