"""
FastAPI application — TAI's Sales_AI Dashboard backend.

Endpoints:
  POST /api/auth/login            → authenticate + JWT
  POST /api/auth/logout           → end session
  GET  /api/auth/me               → current user
  GET  /api/admin/active-sessions → live sessions (Admin/Dev)
  GET  /api/admin/login-history   → audit log (Admin/Dev)
  GET  /api/admin/users           → user list (Admin/Dev)
  POST /api/admin/users           → create user (Admin)
  PUT  /api/admin/users/{id}      → update user (Admin)
  DELETE /api/admin/users/{id}    → deactivate user (Admin)
  GET  /api/admin/system-health   → system metrics (Admin/Dev)
  POST /api/chat                  → AI agent pipeline
  POST /api/sql/execute           → Direct SQL execution
  GET  /api/schema                → Full schema listing
  GET  /api/schema/tables/{name}  → Table detail + sample
  GET  /api/dashboard/overview    → Dashboard stats
  GET  /api/suggestions           → Smart query suggestions
  GET  /health                    → Health check
"""

from __future__ import annotations

import json
import os
import time
import uuid
import logging
from contextlib import asynccontextmanager
from typing import Any, Dict, List

from dotenv import load_dotenv

load_dotenv()

import logfire
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database import (
    init_pool,
    close_pool,
    get_schema_as_text,
    get_table_list,
    get_table_columns,
    get_sample_rows,
    execute_query,
    get_overview_stats,
    check_health,
    get_pool,
)
from models import (
    ChatRequest,
    ChatResponse,
    SQLExecuteRequest,
    SQLExecuteResponse,
    SchemaResponse,
    TableInfo,
    TableDetailResponse,
    ColumnInfo,
    OverviewResponse,
    SuggestionResponse,
    HealthResponse,
)
from agent.langgraph_workflow import set_db_functions, compile_graph
from auth import init_auth_tables
from routers.auth_router import router as auth_router
from routers.admin_router import router as admin_router
from routers.home_router import router as home_router

# ── Logging ───────────────────────────────────────────────
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ── Logfire ───────────────────────────────────────────────
_logfire_token = os.getenv("LOGFIRE_TOKEN", "")
if _logfire_token:
    logfire.configure(token=_logfire_token)
else:
    logfire.configure(send_to_logfire=False)

# ── Compiled LangGraph ────────────────────────────────────
compiled_graph = None

# ── Cached schema text for suggestions ────────────────────
_cached_schema_text: str = ""


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: pool + auth tables + graph.  Shutdown: close pool."""
    global compiled_graph, _cached_schema_text

    # 1. Create asyncpg pool
    await init_pool()
    logger.info("✅  Database pool created")

    # 2. Initialize auth tables + seed data
    try:
        pool = get_pool()
        await init_auth_tables(pool)
        logger.info("✅  Auth tables ready")
    except Exception as exc:
        logger.warning(f"⚠️  Auth tables init failed: {exc}")

    # 3. Inject DB functions into LangGraph nodes
    set_db_functions(get_schema_as_text, execute_query)

    # 4. Compile LangGraph
    compiled_graph = compile_graph()
    logger.info("✅  LangGraph compiled")

    # 5. Pre-cache schema for suggestions endpoint
    try:
        _cached_schema_text = await get_schema_as_text()
        logger.info("✅  Schema pre-cached (%d chars)", len(_cached_schema_text))
    except Exception as exc:
        logger.warning("⚠️  Schema pre-cache failed: %s", exc)

    # Instrument FastAPI with Logfire
    # logfire.instrument_fastapi(app)

    yield

    # Shutdown
    await close_pool()
    logger.info("🛑  Database pool closed")


# ── App ───────────────────────────────────────────────────
app = FastAPI(
    title="TAI's Sales_AI — Enterprise SAP Intelligence Platform",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv(
        "CORS_ORIGINS", "http://localhost:3000,http://localhost:3001,http://localhost:3002,http://localhost:5173"
    ).split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register Routers ──────────────────────────────────────
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(home_router)


# ═══════════════════════════════════════════════════════════
# POST /api/chat
# ═══════════════════════════════════════════════════════════


@app.post("/api/chat", response_model=ChatResponse)
async def api_chat(req: ChatRequest):
    """Run the full LangGraph agent pipeline."""
    with logfire.span("api.chat", message_preview=req.message[:80]):
        t0 = time.perf_counter()
        conv_id = req.conversation_id or str(uuid.uuid4())

        initial_state = {
            "conversation_id": conv_id,
            "user_message": req.message,
            "history": req.history or [],
            "schema_text": _cached_schema_text,
            "schema_cached_at": time.time() if _cached_schema_text else 0,
            "steps": [],
            "retry_count": 0,
            "error_message": "",
        }

        try:
            final_state = await compiled_graph.ainvoke(initial_state)
        except Exception as exc:
            logger.exception("Agent pipeline error")
            raise HTTPException(status_code=500, detail=str(exc))

        total_ms = (time.perf_counter() - t0) * 1000

        return ChatResponse(
            conversation_id=conv_id,
            intent=final_state.get("intent", "unknown"),
            needs_sql=final_state.get("needs_sql", False),
            sql_query=final_state.get("sql_query"),
            sql_explanation=final_state.get("sql_explanation"),
            sql_rows=final_state.get("sql_rows"),
            sql_columns=final_state.get("sql_columns"),
            sql_row_count=final_state.get("sql_row_count", 0),
            sql_execution_ms=final_state.get("sql_execution_ms", 0.0),
            headline=final_state.get("headline"),
            full_answer=final_state.get("full_answer"),
            key_insights=final_state.get("key_insights", []),
            follow_up_questions=final_state.get("follow_up_questions", []),
            data_quality_note=final_state.get("data_quality_note"),
            suggested_viz=final_state.get("suggested_viz"),
            viz_x_axis=final_state.get("viz_x_axis"),
            viz_y_axis=final_state.get("viz_y_axis"),
            viz_title=final_state.get("viz_title"),
            viz_subtitle=final_state.get("viz_subtitle"),
            chat_response=final_state.get("chat_response"),
            suggested_queries=final_state.get("suggested_queries", []),
            error_message=final_state.get("error_message") or None,
            steps=final_state.get("steps", []),
            tables_used=final_state.get("tables_used", []),
        )


# ═══════════════════════════════════════════════════════════
# POST /api/sql/execute
# ═══════════════════════════════════════════════════════════


@app.post("/api/sql/execute", response_model=SQLExecuteResponse)
async def api_sql_execute(req: SQLExecuteRequest):
    """Direct SQL execution (bypasses AI pipeline)."""
    with logfire.span("api.sql_execute"):
        t0 = time.perf_counter()
        try:
            rows, columns, count = await execute_query(req.sql)
            ms = (time.perf_counter() - t0) * 1000
            viz = req.visualization_hint or _auto_viz(columns, count)
            return SQLExecuteResponse(
                rows=rows,
                columns=columns,
                row_count=count,
                execution_ms=round(ms, 1),
                suggested_viz=viz,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc))
        except Exception as exc:
            logger.exception("Direct SQL execution error")
            raise HTTPException(status_code=500, detail=str(exc))


def _auto_viz(columns: List[str], count: int) -> str:
    """Heuristic: pick the best chart type from column names + row count."""
    if count == 1 and len(columns) == 1:
        return "metric"
    if count <= 2:
        return "metric"
    col_lower = [c.lower() for c in columns]
    has_date = any(
        kw in c for c in col_lower for kw in ("date", "dat", "month", "year", "period")
    )
    if has_date and count > 3:
        return "line"
    if count <= 10:
        return "bar"
    if len(columns) == 2:
        return "bar"
    return "table"


# ═══════════════════════════════════════════════════════════
# GET /api/schema
# ═══════════════════════════════════════════════════════════


@app.get("/api/schema", response_model=SchemaResponse)
async def api_schema():
    """Return all tables in the sap_sap schema."""
    with logfire.span("api.schema"):
        tables_raw = await get_table_list()
        tables = [
            TableInfo(
                table_name=t["table_name"],
                row_count=t.get("row_count", 0),
                size_bytes=t.get("size_bytes", 0),
            )
            for t in tables_raw
        ]
        return SchemaResponse(
            schema_name="sap_sap",
            table_count=len(tables),
            tables=tables,
        )


# ═══════════════════════════════════════════════════════════
# GET /api/schema/tables/{name}
# ═══════════════════════════════════════════════════════════


@app.get("/api/schema/tables/{table_name}", response_model=TableDetailResponse)
async def api_table_detail(table_name: str):
    """Column metadata + sample rows for a single table."""
    with logfire.span("api.table_detail", table=table_name):
        cols_raw = await get_table_columns(table_name)
        if not cols_raw:
            raise HTTPException(
                status_code=404, detail=f"Table '{table_name}' not found"
            )

        columns = [
            ColumnInfo(
                column_name=c["column_name"],
                data_type=c["data_type"],
                character_maximum_length=c.get("character_maximum_length"),
                numeric_precision=c.get("numeric_precision"),
                is_nullable=c.get("is_nullable", "YES"),
                column_default=c.get("column_default"),
                is_primary_key=c.get("is_primary_key", False),
            )
            for c in cols_raw
        ]

        sample_rows, sample_columns = await get_sample_rows(table_name, limit=10)

        tables_raw = await get_table_list()
        row_count = 0
        for t in tables_raw:
            if t["table_name"] == table_name:
                row_count = t.get("row_count", 0)
                break

        return TableDetailResponse(
            table_name=table_name,
            columns=columns,
            sample_rows=sample_rows,
            sample_columns=sample_columns,
            row_count=row_count,
        )


# ═══════════════════════════════════════════════════════════
# GET /api/schema/tables/{name}/sample
# ═══════════════════════════════════════════════════════════


@app.get("/api/schema/tables/{table_name}/sample")
async def api_table_sample(table_name: str):
    """Return 10 sample rows from any table."""
    with logfire.span("api.table_sample", table=table_name):
        try:
            rows, columns = await get_sample_rows(table_name, limit=10)
            return {"table_name": table_name, "columns": columns, "rows": rows}
        except Exception as exc:
            raise HTTPException(status_code=500, detail=str(exc))


# ═══════════════════════════════════════════════════════════
# GET /api/dashboard/overview
# ═══════════════════════════════════════════════════════════


@app.get("/api/dashboard/overview", response_model=OverviewResponse)
async def api_dashboard_overview():
    """Aggregated stats for the overview dashboard."""
    with logfire.span("api.dashboard_overview"):
        try:
            stats = await get_overview_stats()
            return OverviewResponse(**stats)
        except Exception as exc:
            logger.exception("Overview stats error")
            raise HTTPException(status_code=500, detail=str(exc))


# ═══════════════════════════════════════════════════════════
# GET /api/suggestions
# ═══════════════════════════════════════════════════════════


@app.get("/api/suggestions", response_model=SuggestionResponse)
async def api_suggestions():
    """Generate smart query suggestions from actual table names."""
    with logfire.span("api.suggestions"):
        tables_raw = await get_table_list()
        table_names = [t["table_name"] for t in tables_raw[:20]]

        suggestions: List[str] = []
        sap_suggestions = {
            "VBAK": "How many sales orders are there?",
            "VBAP": "What are the top 10 materials by order quantity?",
            "KNA1": "List all customers by country",
            "MARA": "How many materials exist by material type?",
            "BKPF": "Show accounting documents by fiscal year",
            "EKKO": "What is the total purchase order value?",
            "LFA1": "List all vendors with their cities",
            "MAKT": "Search for materials by description",
            "BSEG": "Show top GL accounts by posted amount",
            "EKPO": "What are the largest purchase order items?",
        }

        for tname in table_names:
            if tname in sap_suggestions:
                suggestions.append(sap_suggestions[tname])
            elif len(suggestions) < 8:
                suggestions.append(f"Show the first 10 rows from {tname}")

        if not suggestions:
            suggestions = [
                "What tables are in this database?",
                "How many records does the largest table have?",
                "Show me a summary of the database",
            ]

        return SuggestionResponse(suggestions=suggestions[:8])


# ═══════════════════════════════════════════════════════════
# GET /health
# ═══════════════════════════════════════════════════════════


@app.get("/health", response_model=HealthResponse)
async def health():
    """Health check endpoint."""
    import database

    hc = await check_health()
    return HealthResponse(
        status="healthy" if hc["db_connected"] else "degraded",
        db_connected=hc["db_connected"],
        schema_loaded=bool(_cached_schema_text),
        version="2.0.0",
        error=hc.get("error"),
    )


# ═══════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════

if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("APP_PORT", "8000"))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=os.getenv("APP_ENV", "development") == "development",
    )
