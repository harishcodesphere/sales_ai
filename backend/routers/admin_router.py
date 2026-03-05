"""
admin_router.py — Admin-only endpoints.

GET /api/admin/active-sessions  → current active logins
GET /api/admin/login-history    → full audit log
GET /api/admin/users            → all users with roles
POST /api/admin/users           → create user
PUT  /api/admin/users/{id}      → update user
DELETE /api/admin/users/{id}    → deactivate user
POST /api/admin/sessions/{id}/end → force-logout a session
"""

from __future__ import annotations

import logging
import json
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from auth import require_auth, hash_password, expire_all_sessions_for_user
from database import get_pool

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/admin", tags=["admin"])


def require_admin_or_dev(
    payload: Dict[str, Any] = Depends(require_auth),
) -> Dict[str, Any]:
    """Allow Admin or Dev roles."""
    if payload.get("role") not in ("Admin", "Dev"):
        from fastapi import status

        raise HTTPException(status_code=403, detail="Admin or Dev role required")
    return payload


def require_admin(payload: Dict[str, Any] = Depends(require_auth)) -> Dict[str, Any]:
    """Allow Admin role only."""
    if payload.get("role") != "Admin":
        from fastapi import status

        raise HTTPException(status_code=403, detail="Admin role required")
    return payload


# ── Active Sessions ───────────────────────────────────────


@router.get("/active-sessions")
async def get_active_sessions(_: Dict[str, Any] = Depends(require_admin_or_dev)):
    """Return all currently active login sessions."""
    pool = get_pool()
    rows = await pool.fetch("""
        SELECT
            ld.id,
            ld.user_id,
            ld.username,
            ld.role,
            ld.login_time,
            ld.ip_address,
            ld.user_agent,
            ld.session_id,
            ld.status,
            EXTRACT(EPOCH FROM (NOW() - ld.login_time)) AS duration_seconds
        FROM sap_sap."Login_Details" ld
        WHERE ld.status = 'active'
        ORDER BY ld.login_time DESC
        """)
    return {"sessions": [dict(r) for r in rows], "count": len(rows)}


# ── Login History ─────────────────────────────────────────


@router.get("/login-history")
async def get_login_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    role: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None),
    username: Optional[str] = Query(None),
    _: Dict[str, Any] = Depends(require_admin_or_dev),
):
    """Return paginated login history with optional filters."""
    pool = get_pool()

    conditions = []
    params: List[Any] = []

    if role:
        params.append(role)
        conditions.append(f"ld.role = ${len(params)}")
    if status_filter:
        params.append(status_filter)
        conditions.append(f"ld.status = ${len(params)}")
    if username:
        params.append(f"%{username}%")
        conditions.append(f"ld.username ILIKE ${len(params)}")

    where = "WHERE " + " AND ".join(conditions) if conditions else ""
    offset = (page - 1) * page_size

    params.extend([page_size, offset])
    rows = await pool.fetch(
        f"""
        SELECT
            ld.id,
            ld.user_id,
            ld.username,
            ld.role,
            ld.login_time,
            ld.logout_time,
            ld.ip_address,
            ld.user_agent,
            ld.session_id,
            ld.status,
            CASE
                WHEN ld.logout_time IS NOT NULL
                THEN EXTRACT(EPOCH FROM (ld.logout_time - ld.login_time))
                ELSE EXTRACT(EPOCH FROM (NOW() - ld.login_time))
            END AS duration_seconds
        FROM sap_sap."Login_Details" ld
        {where}
        ORDER BY ld.login_time DESC
        LIMIT ${len(params)-1} OFFSET ${len(params)}
        """,
        *params,
    )

    # Total count
    count_params = params[:-2]
    total = await pool.fetchval(
        f'SELECT COUNT(*) FROM sap_sap."Login_Details" ld {where}',
        *count_params,
    )

    return {
        "history": [dict(r) for r in rows],
        "total": int(total or 0),
        "page": page,
        "page_size": page_size,
    }


# ── User Management ───────────────────────────────────────


@router.get("/users")
async def list_users(_: Dict[str, Any] = Depends(require_admin_or_dev)):
    """List all users with their roles."""
    pool = get_pool()
    rows = await pool.fetch("""
        SELECT
            u.id,
            u.first_name,
            u.last_name,
            u.username,
            u."isActive",
            u."LMT",
            r.role_name AS role,
            (
                SELECT MAX(ld.login_time)
                FROM sap_sap."Login_Details" ld
                WHERE ld.user_id = u.id
            ) AS last_login
        FROM sap_sap."Users" u
        LEFT JOIN sap_sap."User_Role_Map" urm ON urm.user_id = u.id
        LEFT JOIN sap_sap."Roles" r ON r.id = urm.role_id
        ORDER BY u.id
        """)
    return {"users": [dict(r) for r in rows]}


class CreateUserRequest(BaseModel):
    first_name: str
    last_name: str
    username: str
    password: str
    role: str  # "Admin", "Dev", "User"
    is_active: bool = True


@router.post("/users")
async def create_user(
    req: CreateUserRequest, _: Dict[str, Any] = Depends(require_admin_or_dev)
):
    """Create a new user."""
    pool = get_pool()

    # Check username uniqueness
    existing = await pool.fetchval(
        'SELECT id FROM sap_sap."Users" WHERE username = $1', req.username
    )
    if existing:
        raise HTTPException(
            status_code=400, detail=f"Username '{req.username}' already exists"
        )

    hashed = hash_password(req.password)

    user_id = await pool.fetchval(
        """
        INSERT INTO sap_sap."Users" (first_name, last_name, username, password, "isActive")
        VALUES ($1, $2, $3, $4, $5) RETURNING id
        """,
        req.first_name,
        req.last_name,
        req.username,
        hashed,
        req.is_active,
    )

    role_id = await pool.fetchval(
        'SELECT id FROM sap_sap."Roles" WHERE role_name = $1', req.role
    )
    if not role_id:
        raise HTTPException(status_code=400, detail=f"Unknown role: {req.role}")

    await pool.execute(
        'INSERT INTO sap_sap."User_Role_Map" (user_id, role_id) VALUES ($1, $2)',
        user_id,
        role_id,
    )

    return {"message": "User created", "user_id": user_id}


class UpdateUserRequest(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None


@router.put("/users/{user_id}")
async def update_user(
    user_id: int,
    req: UpdateUserRequest,
    _: Dict[str, Any] = Depends(require_admin_or_dev),
):
    """Update an existing user."""
    pool = get_pool()

    # Build update query dynamically
    sets = []
    params: List[Any] = []

    if req.first_name is not None:
        params.append(req.first_name)
        sets.append(f"first_name = ${len(params)}")
    if req.last_name is not None:
        params.append(req.last_name)
        sets.append(f"last_name = ${len(params)}")
    if req.password is not None:
        params.append(hash_password(req.password))
        sets.append(f"password = ${len(params)}")
    if req.is_active is not None:
        params.append(req.is_active)
        sets.append(f'"isActive" = ${len(params)}')

    if sets:
        params.append(user_id)
        await pool.execute(
            f'UPDATE sap_sap."Users" SET {", ".join(sets)}, "LMT" = NOW() WHERE id = ${len(params)}',
            *params,
        )

    if req.role is not None:
        role_id = await pool.fetchval(
            'SELECT id FROM sap_sap."Roles" WHERE role_name = $1', req.role
        )
        if not role_id:
            raise HTTPException(status_code=400, detail=f"Unknown role: {req.role}")
        await pool.execute(
            'DELETE FROM sap_sap."User_Role_Map" WHERE user_id = $1', user_id
        )
        await pool.execute(
            'INSERT INTO sap_sap."User_Role_Map" (user_id, role_id) VALUES ($1, $2)',
            user_id,
            role_id,
        )

    return {"message": "User updated"}


@router.delete("/users/{user_id}")
async def deactivate_user(
    user_id: int,
    _: Dict[str, Any] = Depends(require_admin_or_dev),
):
    """Deactivate a user (soft delete)."""
    pool = get_pool()
    await pool.execute(
        'UPDATE sap_sap."Users" SET "isActive" = FALSE, "LMT" = NOW() WHERE id = $1',
        user_id,
    )
    await expire_all_sessions_for_user(pool, user_id)
    return {"message": "User deactivated and sessions expired"}


@router.post("/sessions/{session_id}/end")
async def end_session(
    session_id: str,
    _: Dict[str, Any] = Depends(require_admin_or_dev),
):
    """Force-logout a specific session."""
    pool = get_pool()
    await pool.execute(
        """
        UPDATE sap_sap."Login_Details"
        SET status = 'expired', logout_time = NOW()
        WHERE session_id = $1
        """,
        session_id,
    )
    return {"message": "Session terminated"}


# ── Theme / Customization ─────────────────────────────────


class ThemeUpdate(BaseModel):
    primary_color: str
    secondary_color: str


@router.get("/theme")
async def get_theme(_: Dict[str, Any] = Depends(require_admin_or_dev)):
    pool = get_pool()
    row = await pool.fetchrow(
        'SELECT primary_color, secondary_color FROM sap_sap."Themes" WHERE is_active = TRUE LIMIT 1'
    )
    if not row:
        return {"primary_color": "#8b5cf6", "secondary_color": "#ec4899"}
    return dict(row)


@router.post("/theme")
async def save_theme(
    req: ThemeUpdate, _: Dict[str, Any] = Depends(require_admin_or_dev)
):
    pool = get_pool()
    await pool.execute('UPDATE sap_sap."Themes" SET is_active = FALSE')
    await pool.execute(
        """
        INSERT INTO sap_sap."Themes" (name, primary_color, secondary_color, is_active)
        VALUES ($1, $2, $3, TRUE)
        """,
        "Custom Theme",
        req.primary_color,
        req.secondary_color,
    )
    return {"message": "Theme applied"}


# ── Widget Builder ────────────────────────────────────────


class WidgetCreate(BaseModel):
    name: str
    type: str
    size: str
    config: Optional[Dict[str, Any]] = None


@router.get("/widgets")
async def list_widgets(_: Dict[str, Any] = Depends(require_admin_or_dev)):
    pool = get_pool()
    rows = await pool.fetch('SELECT * FROM sap_sap."Widgets" ORDER BY lmt DESC')
    return {"widgets": [dict(r) for r in rows]}


@router.post("/widgets")
async def create_widget(
    req: WidgetCreate, _: Dict[str, Any] = Depends(require_admin_or_dev)
):
    pool = get_pool()
    wid = await pool.fetchval(
        'INSERT INTO sap_sap."Widgets" (name, type, size, config) VALUES ($1, $2, $3, $4) RETURNING id',
        req.name,
        req.type,
        req.size,
        json.dumps(req.config) if req.config else None,
    )
    return {"message": "Widget created", "id": wid}


@router.delete("/widgets/{widget_id}")
async def delete_widget(
    widget_id: int, _: Dict[str, Any] = Depends(require_admin_or_dev)
):
    pool = get_pool()
    await pool.execute('DELETE FROM sap_sap."Widgets" WHERE id = $1', widget_id)
    return {"message": "Widget deleted"}


# ── System Health ─────────────────────────────────────────


@router.get("/system-health")
async def system_health(_: Dict[str, Any] = Depends(require_admin_or_dev)):
    """Return DB + system health metrics."""
    pool = get_pool()
    try:
        # DB connections
        conn_count = await pool.fetchval("SELECT count(*) FROM pg_stat_activity")
        cache_hit = await pool.fetchrow("""
            SELECT
                round(blks_hit * 100.0 / NULLIF(blks_hit + blks_read, 0), 1) AS cache_hit_ratio,
                blks_hit,
                blks_read
            FROM pg_stat_database
            WHERE datname = current_database()
            """)
        db_size = await pool.fetchval(
            "SELECT pg_size_pretty(pg_database_size(current_database()))"
        )
        return {
            "db_status": "healthy",
            "active_connections": int(conn_count or 0),
            "cache_hit_ratio": (
                float(cache_hit["cache_hit_ratio"])
                if cache_hit and cache_hit["cache_hit_ratio"]
                else 0
            ),
            "database_size": db_size or "N/A",
            "error": None,
        }
    except Exception as exc:
        return {"db_status": "error", "error": str(exc)}
