"""
Pydantic v2 models for all FastAPI request/response schemas.
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field

# ═══════════════════════════════════════════════════════════
# REQUEST MODELS
# ═══════════════════════════════════════════════════════════


class ChatRequest(BaseModel):
    """POST /api/chat body."""

    message: str = Field(..., min_length=1, max_length=4000)
    conversation_id: Optional[str] = None
    history: Optional[List[Dict[str, Any]]] = Field(default_factory=list)


class SQLExecuteRequest(BaseModel):
    """POST /api/sql/execute body."""

    sql: str = Field(..., min_length=1)
    visualization_hint: Optional[str] = None


# ═══════════════════════════════════════════════════════════
# RESPONSE MODELS
# ═══════════════════════════════════════════════════════════


class ChatResponse(BaseModel):
    """Full response from the agent pipeline."""

    conversation_id: str
    intent: str
    needs_sql: bool

    # SQL path
    sql_query: Optional[str] = None
    sql_explanation: Optional[str] = None
    sql_rows: Optional[List[Dict[str, Any]]] = None
    sql_columns: Optional[List[str]] = None
    sql_row_count: int = 0
    sql_execution_ms: float = 0.0

    # Formatted answer
    headline: Optional[str] = None
    full_answer: Optional[str] = None
    key_insights: List[str] = Field(default_factory=list)
    follow_up_questions: List[str] = Field(default_factory=list)
    data_quality_note: Optional[str] = None

    # Visualization
    suggested_viz: Optional[str] = None
    viz_x_axis: Optional[str] = None
    viz_y_axis: Optional[str] = None
    viz_title: Optional[str] = None
    viz_subtitle: Optional[str] = None

    # Chat path
    chat_response: Optional[str] = None
    suggested_queries: List[str] = Field(default_factory=list)

    # Meta
    error_message: Optional[str] = None
    steps: List[str] = Field(default_factory=list)
    tables_used: List[str] = Field(default_factory=list)


class SQLExecuteResponse(BaseModel):
    """Direct SQL execution result."""

    rows: List[Dict[str, Any]]
    columns: List[str]
    row_count: int
    execution_ms: float
    suggested_viz: str = "table"
    error: Optional[str] = None


class TableInfo(BaseModel):
    """Single table metadata."""

    table_name: str
    row_count: int = 0
    size_bytes: int = 0


class ColumnInfo(BaseModel):
    """Single column metadata."""

    column_name: str
    data_type: str
    character_maximum_length: Optional[int] = None
    numeric_precision: Optional[int] = None
    is_nullable: str = "YES"
    column_default: Optional[str] = None
    is_primary_key: bool = False


class SchemaResponse(BaseModel):
    """GET /api/schema response."""

    schema_name: str
    table_count: int
    tables: List[TableInfo]


class TableDetailResponse(BaseModel):
    """GET /api/schema/tables/{name} detail."""

    table_name: str
    columns: List[ColumnInfo]
    sample_rows: List[Dict[str, Any]]
    sample_columns: List[str]
    row_count: int = 0


class OverviewResponse(BaseModel):
    """GET /api/dashboard/overview response."""

    table_count: int
    total_rows: int
    database_size: str
    schema_name: str
    connection_status: str
    top_tables: List[Dict[str, Any]]


class SuggestionResponse(BaseModel):
    """GET /api/suggestions response."""

    suggestions: List[str]


class HealthResponse(BaseModel):
    """GET /health response."""

    status: str
    db_connected: bool
    schema_loaded: bool
    version: str
    error: Optional[str] = None
