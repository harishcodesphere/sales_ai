"""
Home Intent Router — POST /api/home/intent

Runs the home_intent_agent to classify user messages,
then optionally chains into the full SQL pipeline if needed.
"""

from __future__ import annotations

import time
import uuid
import logging
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from agent.pydantic_agents import home_intent_agent, HomeIntent

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/home", tags=["home"])


# ── Request / Response models ────────────────────────────

class HomeIntentRequest(BaseModel):
    message: str
    user_role: str = "User"
    conversation_id: Optional[str] = None
    history: List[Dict[str, Any]] = []


class HomeIntentResponse(BaseModel):
    conversation_id: str
    action: str
    target_page: Optional[str] = None
    query_intent: Optional[str] = None
    response_text: str
    confidence: float
    follow_ups: List[str] = []
    execution_ms: float = 0.0
    # Fields populated when action is sql_query/show_metric/show_chart
    sql_query: Optional[str] = None
    sql_explanation: Optional[str] = None
    sql_rows: Optional[List[Dict[str, Any]]] = None
    sql_columns: Optional[List[str]] = None
    sql_row_count: int = 0
    sql_execution_ms: float = 0.0
    headline: Optional[str] = None
    full_answer: Optional[str] = None
    key_insights: List[str] = []
    follow_up_questions: List[str] = []
    suggested_viz: Optional[str] = None
    viz_x_axis: Optional[str] = None
    viz_y_axis: Optional[str] = None
    viz_title: Optional[str] = None
    viz_subtitle: Optional[str] = None
    chat_response: Optional[str] = None
    error_message: Optional[str] = None


# ── Endpoint ─────────────────────────────────────────────

@router.post("/intent", response_model=HomeIntentResponse)
async def home_intent(req: HomeIntentRequest):
    """
    Classify user intent from the home chat screen.

    1. Run home_intent_agent to decide action type
    2. If sql_query/show_metric/show_chart → chain into full SQL pipeline
    3. Return combined response
    """
    t0 = time.perf_counter()
    conv_id = req.conversation_id or str(uuid.uuid4())

    try:
        # Step 1: Classify intent
        context = f"User role: {req.user_role}. Message: {req.message}"
        result = await home_intent_agent.run(context)
        intent: HomeIntent = result.output

        total_ms = (time.perf_counter() - t0) * 1000

        base_response = HomeIntentResponse(
            conversation_id=conv_id,
            action=intent.action,
            target_page=intent.target_page,
            query_intent=intent.query_intent,
            response_text=intent.response_text,
            confidence=intent.confidence,
            follow_ups=intent.follow_ups,
            execution_ms=round(total_ms, 1),
        )

        # Step 2: If data query or general chat, chain into the full pipeline
        if intent.action in ("sql_query", "show_metric", "show_chart", "general_chat"):
            query_text = intent.query_intent or req.message
            try:
                # Import here to avoid circular imports
                from agent.langgraph_workflow import compile_graph
                from database import get_schema_as_text

                compiled_graph = compile_graph()
                schema_text = await get_schema_as_text()

                initial_state = {
                    "conversation_id": conv_id,
                    "user_message": query_text,
                    "history": req.history,
                    "schema_text": schema_text,
                    "schema_cached_at": time.time(),
                    "steps": [],
                    "retry_count": 0,
                    "error_message": "",
                }

                final_state = await compiled_graph.ainvoke(initial_state)
                sql_ms = (time.perf_counter() - t0) * 1000

                # Merge SQL results into response
                base_response.sql_query = final_state.get("sql_query")
                base_response.sql_explanation = final_state.get("sql_explanation")
                base_response.sql_rows = final_state.get("sql_rows")
                base_response.sql_columns = final_state.get("sql_columns")
                base_response.sql_row_count = final_state.get("sql_row_count", 0)
                base_response.sql_execution_ms = final_state.get("sql_execution_ms", 0.0)
                base_response.headline = final_state.get("headline")
                base_response.full_answer = final_state.get("full_answer")
                base_response.key_insights = final_state.get("key_insights", [])
                base_response.follow_up_questions = final_state.get("follow_up_questions", [])
                base_response.suggested_viz = final_state.get("suggested_viz")
                base_response.viz_x_axis = final_state.get("viz_x_axis")
                base_response.viz_y_axis = final_state.get("viz_y_axis")
                base_response.viz_title = final_state.get("viz_title")
                base_response.viz_subtitle = final_state.get("viz_subtitle")
                base_response.chat_response = final_state.get("chat_response")
                base_response.error_message = final_state.get("error_message") or None
                base_response.execution_ms = round(sql_ms, 1)

                # Route appropriate response text
                if base_response.headline:
                    base_response.response_text = base_response.headline
                elif base_response.chat_response:
                    base_response.response_text = base_response.chat_response
                    
                # Merge follow_up_questions into follow_ups
                if base_response.follow_up_questions:
                    base_response.follow_ups = base_response.follow_up_questions[:3]
                elif final_state.get("suggested_queries"):
                    base_response.follow_ups = final_state.get("suggested_queries", [])[:3]

            except Exception as sql_exc:
                logger.exception("SQL pipeline error in home intent")
                base_response.error_message = str(sql_exc)
                base_response.response_text = (
                    f"I tried to query that data but hit an issue: {str(sql_exc)[:100]}. "
                    "You can try rephrasing or open the Query Studio for more control."
                )

        return base_response

    except Exception as exc:
        logger.exception("Home intent classification error")
        total_ms = (time.perf_counter() - t0) * 1000
        # Graceful fallback — treat as general chat
        return HomeIntentResponse(
            conversation_id=conv_id,
            action="general_chat",
            response_text="I'm having trouble understanding that right now. Could you try rephrasing?",
            confidence=0.0,
            follow_ups=["Show me the dashboard", "How many orders are there?", "Help"],
            execution_ms=round(total_ms, 1),
            error_message=str(exc),
        )
