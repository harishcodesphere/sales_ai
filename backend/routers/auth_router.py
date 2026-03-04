"""
auth_router.py — Authentication endpoints.

POST /api/auth/login   → verify credentials, record session, return JWT
POST /api/auth/logout  → mark session expired
GET  /api/auth/me      → return current user from token
"""

from __future__ import annotations

import uuid
import logging
from typing import Any, Dict

from fastapi import APIRouter, HTTPException, Request, Depends, status
from pydantic import BaseModel

from auth import (
    verify_password,
    create_access_token,
    require_auth,
    get_user_with_role,
    record_login,
    record_logout,
)
from database import get_pool

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    token: str
    user_id: int
    username: str
    first_name: str
    last_name: str
    role: str
    message: str = "Login successful"


@router.post("/login", response_model=LoginResponse)
async def login(req: LoginRequest, request: Request):
    """Authenticate user and return JWT token."""
    pool = get_pool()

    # Look up user
    user = await get_user_with_role(pool, req.username)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )

    if not user["isActive"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account deactivated. Contact your administrator.",
        )

    if not verify_password(req.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )

    # Create JWT
    session_id = str(uuid.uuid4())
    token_payload = {
        "user_id": user["id"],
        "username": user["username"],
        "role": user["role"],
        "session_id": session_id,
    }
    token = create_access_token(token_payload)

    # Record login
    ip = request.client.host if request.client else "unknown"
    ua = request.headers.get("user-agent", "")
    try:
        await record_login(
            pool,
            user_id=user["id"],
            username=user["username"],
            role=user["role"],
            ip_address=ip,
            user_agent=ua,
            session_id=session_id,
        )
    except Exception as exc:
        logger.warning(f"Failed to record login: {exc}")

    logger.info(f"✅ Login: {user['username']} ({user['role']})")

    return LoginResponse(
        token=token,
        user_id=user["id"],
        username=user["username"],
        first_name=user["first_name"],
        last_name=user["last_name"],
        role=user["role"],
    )


class LogoutRequest(BaseModel):
    session_id: str


@router.post("/logout")
async def logout(payload: Dict[str, Any] = Depends(require_auth)):
    """Invalidate the current session."""
    pool = get_pool()
    session_id = payload.get("session_id", "")
    if session_id:
        try:
            await record_logout(pool, session_id)
        except Exception as exc:
            logger.warning(f"Failed to record logout: {exc}")
    return {"message": "Logged out successfully"}


@router.get("/me")
async def get_me(payload: Dict[str, Any] = Depends(require_auth)):
    """Return the current authenticated user's info."""
    pool = get_pool()
    user = await get_user_with_role(pool, payload["username"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "user_id": user["id"],
        "username": user["username"],
        "first_name": user["first_name"],
        "last_name": user["last_name"],
        "role": user["role"],
        "is_active": user["isActive"],
    }
