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
    reasoning: str = Field(description="One-line explanation of classification")


intent_agent = Agent(
    model=fast_model,  # Optimized: Fast model for simple intent classification
    output_type=IntentResult,
    instructions=INTENT_SYSTEM_PROMPT,
)


# ═══════════════════════════════════════════════════════════
# AGENT 2 — SQL Generator
# ═══════════════════════════════════════════════════════════


class SQLGeneration(BaseModel):
    """Structured output from the SQL generation agent."""

    sql: str = Field(description="Complete valid PostgreSQL SELECT query")
    explanation: str = Field(description="Plain English: what this query does")
    confidence: float = Field(ge=0.0, le=1.0)
    tables_used: List[str] = Field(description="List of SAP table names referenced")
    suggested_viz: Literal[
        "bar",
        "line",
        "pie",
        "donut",
        "area",
        "scatter",
        "metric",
        "table",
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
    model=smart_model,  # 70b reasoning for SQL accuracy
    output_type=SQLGeneration,
    instructions=SQL_SYSTEM_PROMPT,
)


# ═══════════════════════════════════════════════════════════
# AGENT 3 — Answer Formatter
# ═══════════════════════════════════════════════════════════


class FormattedAnswer(BaseModel):
    """Human-friendly answer with insights."""

    headline: str = Field(description='E.g. "There are 45,231 total sales orders"')
    full_answer: str = Field(description="2-3 sentence explanation of the results")
    key_insights: List[str] = Field(
        min_length=1,
        max_length=3,
        description="1-3 non-obvious insights from the data",
    )
    follow_up_questions: List[str] = Field(
        min_length=1,
        max_length=3,
        description="1-3 natural follow-up questions",
    )
    data_quality_note: Optional[str] = Field(
        default=None,
        description="Flag potential data quality issues",
    )
    viz_title: str = Field(description="Title for the chart")
    viz_subtitle: str = Field(description="Subtitle / description for the chart")


formatter_agent = Agent(
    model=fast_model,  # Optimized: Fast model for answer formatting (speed)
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
    model=smart_model,  # 70b for SQL repair accuracy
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


# ═══════════════════════════════════════════════════════════
# AGENT 6 — Home Intent Classifier (Nova Home Screen)
# ═══════════════════════════════════════════════════════════


class HomeIntent(BaseModel):
    """Structured output from the home intent classifier."""

    action: Literal[
        "navigate_page",
        "show_inline",
        "sql_query",
        "show_chart",
        "general_chat",
        "show_metric",
        "open_table",
        "system_action",
    ]
    target_page: Optional[str] = Field(
        default=None,
        description="Page slug to navigate/show: dashboard, query, reports, schema, sql-editor, saved-queries, explorer, users, sessions, login-history, system-health, schema-manager, query-lab, agent-monitor, logs, theme, flags, settings",
    )
    query_intent: Optional[str] = Field(
        default=None,
        description="Natural language data question to pass to SQL pipeline",
    )
    response_text: str = Field(
        description="What Nova says back to the user",
    )
    confidence: float = Field(ge=0.0, le=1.0)
    follow_ups: List[str] = Field(
        default_factory=list,
        max_length=3,
        description="Up to 3 follow-up suggestion chips",
    )


HOME_INTENT_SYSTEM_PROMPT = """\
You are the home screen AI for TAI Sales_AI, a SAP analytics dashboard.
Understand what the user wants from natural language and decide the best action.

PAGES AVAILABLE (use these exact slugs for target_page):
  - dashboard → Dashboard Overview page
  - query → AI Query Studio
  - reports → My Reports
  - saved-queries → Saved Queries
  - explorer → Data Explorer
  - schema → Schema Explorer
  - sql-editor → SQL Editor
  - users → User Management (admin only)
  - sessions → Active Sessions (admin only)
  - login-history → Login History (admin only)
  - system-health → System Health (admin only)
  - schema-manager → Schema Manager (dev only)
  - query-lab → Query Lab (dev only)
  - agent-monitor → Agent Monitor (dev only)
  - logs → System Logs (dev only)
  - theme → Theme Studio (dev only)
  - flags → Feature Flags (dev only)
  - settings → Settings

ACTION CLASSIFICATION RULES:

navigate_page — User wants to GO to a page (leave chat, see full page)
  Triggers: "open", "go to", "take me to", "navigate to", "launch", "switch to"
  Examples: "open dashboard", "go to query studio", "take me to reports"

show_inline — User wants to SEE page content INSIDE the chat (stay in chat)
  Triggers: "show me", "display", "show here", "let me see", "what does X look like"
  Examples: "show me the dashboard", "show who is online", "display my reports"

sql_query — User wants DATA from the SAP database
  Triggers: questions about numbers, counts, totals, lists, trends, rankings
  Examples: "how many orders", "top 10 customers", "revenue this month",
            "show me all materials", "what are my open POs"

show_chart — User explicitly asks for a chart/visualization
  Triggers: "chart", "graph", "plot", "visualize", "bar chart", "pie chart"
  Examples: "bar chart of orders by month", "pie chart of materials by type"

show_metric — User asks for a single KPI/number
  Triggers: single number questions, "what is the total", "how much"
  Examples: "total revenue", "how many customers", "average order value"

general_chat — Greetings, help, SAP explanations, capabilities
  Triggers: "hello", "help", "what can you do", "what is VBAK", "explain SD module"
  Examples: "hi", "what tables exist", "explain what BKPF contains"

system_action — Logout, theme toggle, settings
  target_page values: "logout", "theme-toggle", "settings"

IMPORTANT RULES:
1. If the user says just a page name ("dashboard", "reports"), treat as navigate_page
2. If the user says "show me [data]" → sql_query, NOT show_inline
3. If the user says "show me [page name]" → show_inline
4. If unsure between sql_query and general_chat, prefer sql_query
5. Always provide a friendly response_text
6. Always suggest 2-3 follow_ups that are natural next steps
7. For sql_query, put the user's actual data question in query_intent
"""

home_intent_agent = Agent(
    model=smart_model,  # Use smart model for robust JSON/tool calling
    output_type=HomeIntent,
    instructions=HOME_INTENT_SYSTEM_PROMPT,
)
