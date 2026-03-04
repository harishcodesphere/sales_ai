"""
AgentState — LangGraph state definition for SAP AI Agent.

This TypedDict defines every field that flows through the
LangGraph state machine. Each node reads from and writes to
this shared state.
"""

from __future__ import annotations

from typing import TypedDict, List, Optional


class AgentState(TypedDict, total=False):
    """
    Complete state for the SAP AI Agent LangGraph workflow.
    
    Fields are grouped by the node that primarily writes them.
    ``total=False`` means every key is optional so nodes only
    need to return the subset they change.
    """

    # ── Input (set once at invocation) ─────────────────────
    conversation_id: str
    user_message: str
    history: List[dict]           # last N messages

    # ── Schema (cached across turns) ──────────────────────
    schema_text: str              # DDL-style schema string
    schema_cached_at: float       # epoch timestamp

    # ── Intent classification ─────────────────────────────
    intent: str                   # sql_query | general_chat | …
    intent_confidence: float
    needs_sql: bool
    intent_reasoning: str

    # ── SQL generation ────────────────────────────────────
    sql_query: str
    sql_explanation: str
    sql_confidence: float
    suggested_viz: str            # bar | line | pie | …
    viz_x_axis: str
    viz_y_axis: str
    estimated_rows: str
    tables_used: List[str]

    # ── SQL execution ─────────────────────────────────────
    sql_rows: List[dict]
    sql_columns: List[str]
    sql_row_count: int
    sql_execution_ms: float

    # ── Formatted answer ──────────────────────────────────
    headline: str
    full_answer: str
    key_insights: List[str]
    follow_up_questions: List[str]
    data_quality_note: Optional[str]
    viz_title: str
    viz_subtitle: str

    # ── Error / repair loop ───────────────────────────────
    error_message: str
    retry_count: int              # max 1 repair attempt
    original_error: str

    # ── General chat path ─────────────────────────────────
    chat_response: str
    suggested_queries: List[str]
    relevant_tables: List[str]

    # ── Audit / telemetry ─────────────────────────────────
    steps: List[str]              # ordered list of nodes run
    total_latency_ms: float
