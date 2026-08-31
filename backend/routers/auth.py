from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from pydantic import BaseModel

from backend.models import User
from backend.security import verify_password, hash_password, create_access_token, create_refresh_token, verify_token, redis_denylist
from backend.schemas import UserCreate, Token
from backend.dependencies import get_db
from backend.shared import limiter  # FROM SHARED — not main.py

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(user_in: UserCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).filter(User.email == user_in.email))
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pwd = hash_password(user_in.password)
    user = User(email=user_in.email, hashed_password=hashed_pwd)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return {"message": "User created successfully", "onboarding_required": True}

@router.post("/login", response_model=Token)
@limiter.limit("5/minute")
async def login(request: Request, response: Response, form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).filter(User.email == form_data.username))
    user = result.scalars().first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token = create_access_token(data={"sub": user.email})
    refresh_token = create_refresh_token(data={"sub": user.email})
    
    # Store refresh token in HttpOnly cookie
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False,  # False for localhost dev; True in production
        samesite="lax",
        max_age=7 * 24 * 60 * 60  # 7 days
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/refresh", response_model=Token)
async def refresh_token(request: Request, response: Response):
    refresh_tok = request.cookies.get("refresh_token")
    if not refresh_tok:
        raise HTTPException(status_code=401, detail="Refresh token missing")
    
    payload = await verify_token(refresh_tok)
    email = payload.get("sub")
    if not email:
        raise HTTPException(status_code=401, detail="Invalid token")
        
    access_token = create_access_token(data={"sub": email})
    new_refresh_token = create_refresh_token(data={"sub": email})
    
    response.set_cookie(
        key="refresh_token",
        value=new_refresh_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=7 * 24 * 60 * 60
    )
    
    # Blacklist the old refresh token (skip if Redis unavailable)
    jti = payload.get("jti")
    if jti:
        try:
            await redis_denylist.setex(f"denylist:{jti}", 7 * 24 * 60 * 60, "true")
        except Exception:
            pass
        
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/logout")
async def logout(request: Request, response: Response):
    refresh_tok = request.cookies.get("refresh_token")
    if refresh_tok:
        try:
            payload = await verify_token(refresh_tok)
            jti = payload.get("jti")
            if jti:
                try:
                    await redis_denylist.setex(f"denylist:{jti}", 7 * 24 * 60 * 60, "true")
                except Exception:
                    pass
        except Exception:
            pass
            
    response.delete_cookie(key="refresh_token")
    return {"message": "Successfully logged out"}
