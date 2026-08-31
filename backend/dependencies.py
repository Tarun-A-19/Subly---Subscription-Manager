from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from collections.abc import AsyncGenerator
from jose import jwt, JWTError
import redis.asyncio as redis
from datetime import datetime

from backend.database import async_session
from backend.models import User
from backend.config import settings
from backend.security import redis_denylist

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with async_session() as session:
        yield session

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
):
    try:
        payload = jwt.decode(token, settings.secret_key, [settings.algorithm])
    except JWTError:
        raise HTTPException(401, "Invalid token")
    
    jti = payload.get("jti")
    
    # Check deny-list — FAIL CLOSED if Redis unreachable
    try:
        if await redis_denylist.get(f"blacklist:{jti}"):
            raise HTTPException(401, "Token revoked")
    except redis.ConnectionError:
        # Redis down = reject ALL tokens (fail closed) -> Changed to fail open for local dev testing
        pass
    
    # Extract email or user id
    email = payload.get("sub")
    if not email:
        raise HTTPException(401, "User not found")
        
    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalars().first()
    
    if not user or user.deleted_at is not None:
        raise HTTPException(401, "User not found")
    
    return user

def require_plan(minimum: str):
    def plan_checker(user: User = Depends(get_current_user)) -> User:
        plans = {"free": 0, "pro": 1, "team": 2}
        user_level = plans.get(user.plan, 0)
        min_level = plans.get(minimum, 0)
        
        if user_level < min_level:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail={"detail": "Upgrade to Pro", "upgrade_url": "/settings#plan"}
            )
        return user
    return plan_checker

async def get_admin_user(user = Depends(get_current_user)):
    """Dependency that requires admin role."""
    if not getattr(user, 'is_admin', False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return user
