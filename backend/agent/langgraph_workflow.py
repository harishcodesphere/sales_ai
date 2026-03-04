"""
LangGraph workflow — the BRAIN of the system.

Defines the state-machine graph that orchestrates every step:

  START → load_schema → classify_intent
                              │
                ┌──────────────┴───────────────┐
          (needs_sql=True)              (needs_sql=False)
                │                              │
          generate_sql                  general_response
                │                              │
          execute_sql                         END
                │
      ┌─────────┴──────────┐
    (ok)                 (error)
      │                    │
  format_answer        repair_sql
      │                    │
     END             retry → execute_sql
                     give up → END
"""

from __future__ import annotations

import json
import time
import logging
from typing import Any, Dict

import logfire
from langgraph.graph import StateGraph, END, START

from .state import AgentState
from .pydantic_agents import (
    intent_agent,
    sql_agent,
    formatter_agent,
    repair_agent,
    chat_agent,
)

logger = logging.getLogger(__name__)


# ── helper ────────────────────────────────────────────────
# database functions are injected at compile-time via closure
_get_schema_fn = None
_execute_query_fn = None


def set_db_functions(get_schema_fn, execute_query_fn):
    """Called once at startup from main.py to inject DB helpers."""
    global _get_schema_fn, _execute_query_fn
    _get_schema_fn = get_schema_fn
    _execute_query_fn = execute_query_fn


# ═══════════════════════════════════════════════════════════
# NODE: load_schema
# ═══════════════════════════════════════════════════════════

async def node_load_schema(state: AgentState) -> Dict[str, Any]:
    """
    Fetch schema DDL from information_schema via asyncpg.
    Cached for 10 minutes inside the conversation state so
    follow-up turns skip the DB call.
    """
    now = time.time()
    cached_at = state.get("schema_cached_at", 0) or 0
    if state.get("schema_text") and cached_at > now - 600:
        return {"steps": (state.get("steps") or []) + ["schema:cached"]}

    with logfire.span("node.load_schema"):
        schema_text = await _get_schema_fn()
        logfire.info("schema_loaded", length=len(schema_text))
        return {
            "schema_text": schema_text,
            "schema_cached_at": now,
            "steps": (state.get("steps") or []) + ["schema:loaded"],
        }


# ═══════════════════════════════════════════════════════════
# NODE: classify_intent
# ═══════════════════════════════════════════════════════════

async def node_classify_intent(state: AgentState) -> Dict[str, Any]:
    """Use PydanticAI intent_agent to classify the user message."""
    with logfire.span("node.classify_intent"):
        history_tail = json.dumps(
            (state.get("history") or [])[-4:], default=str
        )
        prompt = (
            f"User message: {state['user_message']}\n\n"
            f"Recent history:\n{history_tail}"
        )
        result = await intent_agent.run(prompt)
        r = result.output
        logfire.info(
            "intent_classified",
            intent=r.intent,
            confidence=r.confidence,
            needs_sql=r.needs_sql,
        )
        return {
            "intent": r.intent,
            "intent_confidence": r.confidence,
            "needs_sql": r.needs_sql,
            "intent_reasoning": r.reasoning,
            "steps": (state.get("steps") or []) + [f"intent:{r.intent}"],
        }


# ═══════════════════════════════════════════════════════════
# NODE: generate_sql
# ═══════════════════════════════════════════════════════════

async def node_generate_sql(state: AgentState) -> Dict[str, Any]:
    """Use PydanticAI sql_agent to produce a validated SELECT query."""
    with logfire.span("node.generate_sql"):
        history_tail = json.dumps(
            (state.get("history") or [])[-4:], default=str
        )
        prompt = (
            f"Database Schema:\n{state.get('schema_text', '')}\n\n"
            f"User Question: {state['user_message']}\n\n"
            f"Conversation context:\n{history_tail}"
        )
        result = await sql_agent.run(prompt)
        r = result.output
        logfire.info(
            "sql_generated",
            sql_preview=r.sql[:120],
            confidence=r.confidence,
            tables=r.tables_used,
        )
        return {
            "sql_query": r.sql,
            "sql_explanation": r.explanation,
            "sql_confidence": r.confidence,
            "suggested_viz": r.suggested_viz,
            "viz_x_axis": r.viz_x_axis or "",
            "viz_y_axis": r.viz_y_axis or "",
            "estimated_rows": r.estimated_rows,
            "tables_used": r.tables_used,
            "steps": (state.get("steps") or []) + ["sql:generated"],
        }


# ═══════════════════════════════════════════════════════════
# NODE: execute_sql
# ═══════════════════════════════════════════════════════════

async def node_execute_sql(state: AgentState) -> Dict[str, Any]:
    """Execute the generated SQL against asyncpg pool."""
    t0 = time.perf_counter()
    sql = state.get("sql_query", "")
    with logfire.span("node.execute_sql", sql_preview=sql[:120]):
        try:
            rows, columns, count = await _execute_query_fn(sql)
            ms = (time.perf_counter() - t0) * 1000
            logfire.info("sql_executed", rows=count, execution_ms=round(ms, 1))
            return {
                "sql_rows": rows,
                "sql_columns": columns,
                "sql_row_count": count,
                "sql_execution_ms": round(ms, 1),
                "error_message": "",
                "steps": (state.get("steps") or []) + [
                    f"sql:executed:{count}rows"
                ],
            }
        except Exception as exc:
            logfire.error("sql_execution_failed", error=str(exc))
            return {
                "sql_rows": [],
                "sql_columns": [],
                "sql_row_count": 0,
                "error_message": str(exc),
                "original_error": str(exc),
                "steps": (state.get("steps") or []) + ["sql:error"],
            }


# ═══════════════════════════════════════════════════════════
# NODE: repair_sql
# ═══════════════════════════════════════════════════════════

async def node_repair_sql(state: AgentState) -> Dict[str, Any]:
    """Use PydanticAI repair_agent to fix a broken query (max 1 retry)."""
    retry = state.get("retry_count", 0) or 0
    if retry >= 1:
        logfire.info("repair_gave_up", retries=retry)
        return {
            "retry_count": 2,  # signal to router to stop
            "steps": (state.get("steps") or []) + ["repair:gave_up"],
        }

    with logfire.span("node.repair_sql"):
        prompt = (
            f"Schema:\n{state.get('schema_text', '')}\n\n"
            f"Broken SQL:\n{state.get('sql_query', '')}\n\n"
            f"Error: {state.get('original_error', '')}\n\n"
            f"Original user question: {state.get('user_message', '')}"
        )
        result = await repair_agent.run(prompt)
        r = result.output
        logfire.info(
            "sql_repaired",
            diagnosis=r.error_diagnosis,
            fix=r.fix_description,
        )
        return {
            "sql_query": r.repaired_sql,
            "retry_count": retry + 1,
            "error_message": "",
            "steps": (state.get("steps") or []) + ["sql:repaired"],
        }


# ═══════════════════════════════════════════════════════════
# NODE: format_answer
# ═══════════════════════════════════════════════════════════

async def node_format_answer(state: AgentState) -> Dict[str, Any]:
    """Use PydanticAI formatter_agent to build a human-friendly answer."""
    rows = state.get("sql_rows") or []

    with logfire.span("node.format_answer"):
        # Lean summary: max 5 rows, each field capped at 200 chars to stay within TPM
        lean_rows = []
        for row in rows[:5]:
            rd = row if isinstance(row, dict) else dict(row)
            lean_rows.append({k: (str(v)[:200] + "\u2026" if len(str(v)) > 200 else str(v)) for k, v in rd.items()})

        total = state.get("sql_row_count", 0)
        prompt = (
            f"Question: {state.get('user_message', '')}\n\n"
            f"SQL Used:\n{state.get('sql_query', '')}\n\n"
            f"SQL Error Encountered: {state.get('error_message') or 'None'}\n\n"
            f"Total rows matched: {total} | Columns: {state.get('sql_columns', [])}\n"
            f"Sample ({len(lean_rows)} rows):\n{json.dumps(lean_rows, default=str)}\n\n"
            f"Execution time: {state.get('sql_execution_ms', 0):.0f}ms\n\n"
            "If an SQL Error Encountered is NOT 'None', politely explain to the user what went wrong (e.g., they asked for data in a table that does not exist in our schema). Be helpful. "
            "If Total rows matched is 0 and no error occurred, clearly explain why no data was found for their specific filter or table. "
            "Don't just say 'No results found' - analyze the user's condition (like looking for a Purchase Order when only Sales Orders exist) and gently correct them."
        )
        result = await formatter_agent.run(prompt)
        r = result.output
        return {
            "headline": r.headline,
            "full_answer": r.full_answer,
            "key_insights": r.key_insights,
            "follow_up_questions": r.follow_up_questions,
            "data_quality_note": r.data_quality_note,
            "viz_title": r.viz_title,
            "viz_subtitle": r.viz_subtitle,
            "steps": (state.get("steps") or []) + ["answer:formatted"],
        }


# ═══════════════════════════════════════════════════════════
# NODE: general_response
# ═══════════════════════════════════════════════════════════

async def node_general_response(state: AgentState) -> Dict[str, Any]:
    """Use PydanticAI chat_agent for non-SQL conversations."""
    with logfire.span("node.general_response"):
        schema_preview = (state.get("schema_text") or "")[:800]
        history_tail = json.dumps(
            (state.get("history") or [])[-4:], default=str
        )
        prompt = (
            f"Schema overview:\n{schema_preview}\n\n"
            f"Conversation history:\n{history_tail}\n\n"
            f"User message: {state.get('user_message', '')}"
        )
        result = await chat_agent.run(prompt)
        r = result.output
        return {
            "chat_response": r.response,
            "suggested_queries": r.suggested_queries,
            "relevant_tables": r.relevant_tables,
            "steps": (state.get("steps") or []) + ["chat:responded"],
        }


# ═══════════════════════════════════════════════════════════
# ROUTING FUNCTIONS
# ═══════════════════════════════════════════════════════════

def route_after_intent(state: AgentState) -> str:
    """Route based on whether we need SQL or just a chat reply."""
    if state.get("needs_sql"):
        return "generate_sql"
    return "general_response"


def route_after_execute(state: AgentState) -> str:
    """Route based on whether SQL execution succeeded."""
    if state.get("error_message"):
        return "repair_sql"
    return "format_answer"


def route_after_repair(state: AgentState) -> str:
    """Route: retry execution or give up."""
    if (state.get("retry_count") or 0) >= 2:
        return "format_answer"
    return "execute_sql"


# ═══════════════════════════════════════════════════════════
# BUILD & COMPILE THE GRAPH
# ═══════════════════════════════════════════════════════════

def build_graph() -> StateGraph:
    """Construct the LangGraph state machine."""
    graph = StateGraph(AgentState)

    # Register nodes
    graph.add_node("load_schema", node_load_schema)
    graph.add_node("classify_intent", node_classify_intent)
    graph.add_node("generate_sql", node_generate_sql)
    graph.add_node("execute_sql", node_execute_sql)
    graph.add_node("repair_sql", node_repair_sql)
    graph.add_node("format_answer", node_format_answer)
    graph.add_node("general_response", node_general_response)

    # Edges
    graph.add_edge(START, "load_schema")
    graph.add_edge("load_schema", "classify_intent")

    graph.add_conditional_edges(
        "classify_intent",
        route_after_intent,
        {
            "generate_sql": "generate_sql",
            "general_response": "general_response",
        },
    )

    graph.add_edge("generate_sql", "execute_sql")

    graph.add_conditional_edges(
        "execute_sql",
        route_after_execute,
        {
            "format_answer": "format_answer",
            "repair_sql": "repair_sql",
        },
    )

    graph.add_conditional_edges(
        "repair_sql",
        route_after_repair,
        {
            "execute_sql": "execute_sql",
            "format_answer": "format_answer",
        },
    )

    graph.add_edge("format_answer", END)
    graph.add_edge("general_response", END)

    return graph


def compile_graph():
    """Build + compile → ready for .ainvoke()."""
    return build_graph().compile()
