"""
PydanticAI agent definitions — the MUSCLES of the system.

Each agent wraps a single LLM call with:
  • A typed Pydantic v2 output_type for structured output
  • System instructions injected from prompts.py
  • Automatic validation + retry on malformed JSON

These agents are called from inside LangGraph nodes
(see langgraph_workflow.py).
"""

from __future__ import annotations

import os
from typing import List, Literal, Optional

from pydantic import BaseModel, Field
from pydantic_ai import Agent
from pydantic_ai.models.groq import GroqModel
from pydantic_ai.providers.groq import GroqProvider

from .prompts import (
    INTENT_SYSTEM_PROMPT,
    SQL_SYSTEM_PROMPT,
    FORMATTER_SYSTEM_PROMPT,
    REPAIR_SYSTEM_PROMPT,
    CHAT_SYSTEM_PROMPT,
)

# ── Model wrappers ────────────────────────────────────────
# All agents use Groq llama-3.3-70b-versatile.
# Ollama llama3 does NOT support tool/function-calling (required by PydanticAI).

_groq_key = os.getenv("GROQ_API_KEY", "")
_groq_provider = GroqProvider(api_key=_groq_key) if _groq_key else "groq"

# Fast model: llama-3.1-8b-instant — for simple tasks (intent classification)
fast_model = GroqModel(
    os.getenv("GROQ_FAST_MODEL", "llama-3.1-8b-instant"),
    provider=_groq_provider,
)

# Smart model: Llama 4 Maverick 17B — fresh quota, tool-calling, 128K context
# Used for SQL generation, SQL repair, and answer formatting
smart_model = GroqModel(
    os.getenv("GROQ_SMART_MODEL", "meta-llama/llama-4-maverick-17b-128e-instruct"),
    provider=_groq_provider,
)


# ═══════════════════════════════════════════════════════════
# AGENT 1 — Intent Classifier
# ═══════════════════════════════════════════════════════════

class IntentResult(BaseModel):
    """Structured output from the intent classifier."""

    intent: Literal[
        "sql_query",
        "general_chat",
        "schema_question",
        "visualization_request",
        "follow_up_query",
    ]
    confidence: float = Field(ge=0.0, le=1.0)
    needs_sql: bool = Field(
        description="True if the intent requires generating & running SQL"
    )
    reasoning: str = Field(
        description="One-line explanation of classification"
    )


intent_agent = Agent(
    model=smart_model,
    output_type=IntentResult,
    instructions=INTENT_SYSTEM_PROMPT,
)


# ═══════════════════════════════════════════════════════════
# AGENT 2 — SQL Generator
# ═══════════════════════════════════════════════════════════

class SQLGeneration(BaseModel):
    """Structured output from the SQL generation agent."""

    sql: str = Field(
        description="Complete valid PostgreSQL SELECT query"
    )
    explanation: str = Field(
        description="Plain English: what this query does"
    )
    confidence: float = Field(ge=0.0, le=1.0)
    tables_used: List[str] = Field(
        description="List of SAP table names referenced"
    )
    suggested_viz: Literal[
        "bar", "line", "pie", "donut",
        "area", "scatter", "metric", "table",
    ] = Field(description="Best chart type for the result")
    viz_x_axis: Optional[str] = Field(
        default=None, description="Column to use for X axis"
    )
    viz_y_axis: Optional[str] = Field(
        default=None, description="Column to use for Y axis"
    )
    estimated_rows: str = Field(
        description='E.g. "1 row", "~100 rows", "large dataset"'
    )


sql_agent = Agent(
    model=smart_model,   # 70b reasoning for SQL accuracy
    output_type=SQLGeneration,
    instructions=SQL_SYSTEM_PROMPT,
)


# ═══════════════════════════════════════════════════════════
# AGENT 3 — Answer Formatter
# ═══════════════════════════════════════════════════════════

class FormattedAnswer(BaseModel):
    """Human-friendly answer with insights."""

    headline: str = Field(
        description='E.g. "There are 45,231 total sales orders"'
    )
    full_answer: str = Field(
        description="2-3 sentence explanation of the results"
    )
    key_insights: List[str] = Field(
        min_length=1, max_length=3,
        description="1-3 non-obvious insights from the data",
    )
    follow_up_questions: List[str] = Field(
        min_length=1, max_length=3,
        description="1-3 natural follow-up questions",
    )
    data_quality_note: Optional[str] = Field(
        default=None,
        description="Flag potential data quality issues",
    )
    viz_title: str = Field(description="Title for the chart")
    viz_subtitle: str = Field(
        description="Subtitle / description for the chart"
    )


formatter_agent = Agent(
    model=smart_model,   # 70b for quality answer formatting
    output_type=FormattedAnswer,
    instructions=FORMATTER_SYSTEM_PROMPT,
)


# ═══════════════════════════════════════════════════════════
# AGENT 4 — SQL Repair
# ═══════════════════════════════════════════════════════════

class RepairedSQL(BaseModel):
    """Output when repairing a broken SQL query."""

    repaired_sql: str = Field(description="Fixed SELECT query")
    error_diagnosis: str = Field(description="What was wrong")
    fix_description: str = Field(description="What was changed")


repair_agent = Agent(
    model=smart_model,   # 70b for SQL repair accuracy
    output_type=RepairedSQL,
    instructions=REPAIR_SYSTEM_PROMPT,
)


# ═══════════════════════════════════════════════════════════
# AGENT 5 — General Chat (Nova)
# ═══════════════════════════════════════════════════════════

class ChatReply(BaseModel):
    """Response for non-SQL conversations."""

    response: str = Field(description="Nova's reply")
    suggested_queries: List[str] = Field(
        max_length=3,
        description="Up to 3 SQL questions the user could ask",
    )
    relevant_tables: List[str] = Field(
        description="SAP tables relevant to the user's question"
    )


chat_agent = Agent(
    model=fast_model,
    output_type=ChatReply,
    instructions=CHAT_SYSTEM_PROMPT,
)
