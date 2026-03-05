"""
auth.py — JWT authentication, bcrypt password hashing, and session tracking.

Handles:
  - Password hashing/verification with bcrypt
  - JWT token creation and validation
  - Login session tracking in sap_sap."Login_Details"
  - User lookup from sap_sap."Users" + "User_Role_Map" + "Roles"
"""

from __future__ import annotations

import os
import logging
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

import bcrypt
import jwt
from fastapi import Header, HTTPException, status

logger = logging.getLogger(__name__)

JWT_SECRET = os.getenv("JWT_SECRET", "tai-sales-ai-secret-key-min-32-chars-here!")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "8"))


# ── Password Hashing ──────────────────────────────────────


def hash_password(plain: str) -> str:
    """Hash a plain-text password with bcrypt."""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(plain.encode(), salt).decode()


def verify_password(plain: str, hashed: str) -> bool:
    """Verify a plain-text password against a bcrypt hash."""
    try:
        return bcrypt.checkpw(plain.encode(), hashed.encode())
    except Exception:
        return False


# ── JWT Tokens ────────────────────────────────────────────


def create_access_token(payload: Dict[str, Any]) -> str:
    """Create a signed JWT token with expiry."""
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRE_HOURS)
    data = {**payload, "exp": expire, "iat": datetime.now(timezone.utc)}
    return jwt.encode(data, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_token(token: str) -> Dict[str, Any]:
    """Decode and validate a JWT token. Raises HTTPException on failure."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired. Please sign in again.",
        )
    except jwt.InvalidTokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {exc}",
        )


# ── Token Extraction from Header ─────────────────────────


def get_token_from_header(authorization: str = Header(default="")) -> Optional[str]:
    """Extract Bearer token from Authorization header."""
    if authorization.startswith("Bearer "):
        return authorization[7:]
    return None


def require_auth(authorization: str = Header(default="")) -> Dict[str, Any]:
    """FastAPI dependency: require valid JWT. Returns decoded payload."""
    token = get_token_from_header(authorization)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header missing or invalid format.",
        )
    return decode_token(token)


def require_role(*allowed_roles: str):
    """Return a FastAPI dependency that requires one of the specified roles."""

    def dependency(payload: Dict[str, Any] = require_auth) -> Dict[str, Any]:
        role = payload.get("role", "")
        if role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: {', '.join(allowed_roles)}. Your role: {role}",
            )
        return payload

    return dependency


# ── Database Auth Operations ──────────────────────────────


async def get_user_with_role(pool, username: str) -> Optional[Dict[str, Any]]:
    """
    Fetch user + role from the DB.
    Returns dict with: id, first_name, last_name, username, password, isActive, role
    or None if user not found.
    """
    row = await pool.fetchrow(
        """
        SELECT
            u.id,
            u.first_name,
            u.last_name,
            u.username,
            u.password,
            u."isActive",
            r.role_name AS role
        FROM sap_sap."Users" u
        JOIN sap_sap."User_Role_Map" urm ON urm.user_id = u.id
        JOIN sap_sap."Roles" r ON r.id = urm.role_id
        WHERE u.username = $1
        LIMIT 1
        """,
        username,
    )
    return dict(row) if row else None


async def record_login(
    pool,
    user_id: int,
    username: str,
    role: str,
    ip_address: str,
    user_agent: str,
    session_id: str,
) -> int:
    """Insert a Login_Details row and return the new record id."""
    row = await pool.fetchrow(
        """
        INSERT INTO sap_sap."Login_Details"
            (user_id, username, role, ip_address, user_agent, session_id, status, login_time)
        VALUES ($1, $2, $3, $4, $5, $6, 'active', NOW())
        RETURNING id
        """,
        user_id,
        username,
        role,
        ip_address,
        user_agent,
        session_id,
    )
    return row["id"]


async def record_logout(pool, session_id: str) -> None:
    """Update Login_Details to mark the session as logged out."""
    await pool.execute(
        """
        UPDATE sap_sap."Login_Details"
        SET logout_time = NOW(), status = 'logout'
        WHERE session_id = $1 AND status = 'active'
        """,
        session_id,
    )


async def expire_all_sessions_for_user(pool, user_id: int) -> None:
    """Set all active sessions for a user to 'expired' — admin force-logout."""
    await pool.execute(
        """
        UPDATE sap_sap."Login_Details"
        SET status = 'expired', logout_time = NOW()
        WHERE user_id = $1 AND status = 'active'
        """,
        user_id,
    )


async def init_auth_tables(pool) -> None:
    """
    Create auth tables if they don't exist and seed default roles + users.
    Called once at application startup.
    """
    logger.info("🔐 Initializing auth tables...")

    # Create tables
    await pool.execute("""
        CREATE TABLE IF NOT EXISTS sap_sap."Users" (
            id         SERIAL PRIMARY KEY,
            first_name VARCHAR(100) NOT NULL,
            last_name  VARCHAR(100) NOT NULL,
            username   VARCHAR(100) UNIQUE NOT NULL,
            password   VARCHAR(255) NOT NULL,
            "isActive" BOOLEAN DEFAULT TRUE,
            "LMT"      TIMESTAMP DEFAULT NOW()
        )
    """)

    await pool.execute("""
        CREATE TABLE IF NOT EXISTS sap_sap."Roles" (
            id        SERIAL PRIMARY KEY,
            role_name VARCHAR(50) NOT NULL,
            lmt       TIMESTAMP DEFAULT NOW()
        )
    """)

    await pool.execute("""
        CREATE TABLE IF NOT EXISTS sap_sap."User_Role_Map" (
            user_id INTEGER REFERENCES sap_sap."Users"(id),
            role_id INTEGER REFERENCES sap_sap."Roles"(id),
            lmt     TIMESTAMP DEFAULT NOW(),
            PRIMARY KEY (user_id, role_id)
        )
    """)

    await pool.execute("""
        CREATE TABLE IF NOT EXISTS sap_sap."Login_Details" (
            id          SERIAL PRIMARY KEY,
            user_id     INTEGER REFERENCES sap_sap."Users"(id),
            username    VARCHAR(100),
            role        VARCHAR(50),
            login_time  TIMESTAMP DEFAULT NOW(),
            logout_time TIMESTAMP,
            ip_address  VARCHAR(50),
            user_agent  TEXT,
            session_id  VARCHAR(255),
            status      VARCHAR(20) DEFAULT 'active'
        )
    """)

    logger.info("✅ Auth tables created/verified")

    # Seed Roles
    await pool.execute("""
        INSERT INTO sap_sap."Roles" (id, role_name)
        VALUES (1, 'Admin'), (2, 'Dev'), (3, 'User')
        ON CONFLICT (id) DO NOTHING
    """)

    # Seed Users
    seed_users = [
        (1, "Admin", "User", "admin", "admin123", "Admin"),
        (2, "Dev", "User", "devuser", "dev123", "Dev"),
        (3, "Regular", "User", "user1", "user123", "User"),
    ]

    for uid, fname, lname, uname, plain_pw, role_name in seed_users:
        # Check if user exists
        existing = await pool.fetchval(
            'SELECT id FROM sap_sap."Users" WHERE username = $1', uname
        )
        if not existing:
            hashed = hash_password(plain_pw)
            await pool.execute(
                """
                INSERT INTO sap_sap."Users" (id, first_name, last_name, username, password, "isActive")
                VALUES ($1, $2, $3, $4, $5, TRUE)
                ON CONFLICT (id) DO NOTHING
                """,
                uid,
                fname,
                lname,
                uname,
                hashed,
            )
            # Get role id
            role_id = await pool.fetchval(
                'SELECT id FROM sap_sap."Roles" WHERE role_name = $1', role_name
            )
            if role_id:
                await pool.execute(
                    """
                    INSERT INTO sap_sap."User_Role_Map" (user_id, role_id)
                    VALUES ($1, $2) ON CONFLICT DO NOTHING
                    """,
                    uid,
                    role_id,
                )
            logger.info(f"✅ Seeded user: {uname} ({role_name})")
        else:
            logger.info(f"ℹ️  User already exists: {uname}")

    # Create Dev Tools tables (Themes, Widgets)
    await pool.execute("""
        CREATE TABLE IF NOT EXISTS sap_sap."Themes" (
            id      SERIAL PRIMARY KEY,
            name    VARCHAR(100) NOT NULL,
            primary_color   VARCHAR(20) NOT NULL,
            secondary_color VARCHAR(20) NOT NULL,
            is_active       BOOLEAN DEFAULT FALSE,
            lmt     TIMESTAMP DEFAULT NOW()
        )
    """)

    await pool.execute("""
        CREATE TABLE IF NOT EXISTS sap_sap."Widgets" (
            id      SERIAL PRIMARY KEY,
            name    VARCHAR(100) NOT NULL,
            type    VARCHAR(50) NOT NULL,
            size    VARCHAR(50) NOT NULL,
            config  JSONB,
            lmt     TIMESTAMP DEFAULT NOW()
        )
    """)
    logger.info("✅ Dev tables created/verified")

    # Reset sequences to prevent out-of-sync errors during manual seeding
    try:
        # Check if Users table has any records before resetting sequence
        max_id = await pool.fetchval('SELECT MAX(id) FROM sap_sap."Users"')
        if max_id:
            await pool.execute(f"SELECT setval('sap_sap.\"Users_id_seq\"', {max_id})")

        max_role_id = await pool.fetchval('SELECT MAX(id) FROM sap_sap."Roles"')
        if max_role_id:
            await pool.execute(
                f"SELECT setval('sap_sap.\"Roles_id_seq\"', {max_role_id})"
            )

        logger.info("✅ Sequences reset successfully")
    except Exception as e:
        logger.warning(f"⚠️ Sequence reset skipped/failed (this is usually fine): {e}")

    logger.info("✅ Auth seed complete")
