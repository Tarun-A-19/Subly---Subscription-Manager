import redis.asyncio as redis
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import HTTPException, status
from backend.config import settings
import uuid
import structlog

logger = structlog.get_logger()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

redis_denylist = redis.from_url(settings.redis_url, db=2)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict) -> str:
    payload = {
        **data,
        "exp": datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes),
        "jti": str(uuid.uuid4())  # unique token ID
    }
    return jwt.encode(payload, settings.secret_key, settings.algorithm)

def create_refresh_token(data: dict) -> str:
    payload = {
        **data,
        "exp": datetime.utcnow() + timedelta(days=settings.refresh_token_expire_days),
        "jti": str(uuid.uuid4())
    }
    return jwt.encode(payload, settings.secret_key, settings.algorithm)

# Verify token is simplified or removed. Let's keep it just for non-dependency use if any,
# or we move all logic to dependencies as requested.
async def verify_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
            headers={"WWW-Authenticate": "Bearer"},
        )
