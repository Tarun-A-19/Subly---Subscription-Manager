from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timedelta

from backend.models import User
from backend.dependencies import get_current_user, get_db

router = APIRouter(prefix="/api/v1/users", tags=["users"])

@router.get("/me")
async def read_users_me(current_user: User = Depends(get_current_user)):
    return {
        "email": current_user.email,
        "plan": current_user.plan,
        "created_at": current_user.created_at,
        "is_admin": getattr(current_user, 'is_admin', False),
        "gmail_connected": getattr(current_user, 'gmail_connected', False),
        "onboarding_completed": getattr(current_user, 'onboarding_completed', False),
        "preferred_currency": getattr(current_user, 'preferred_currency', 'INR'),
        "theme": getattr(current_user, 'theme', 'system'),
    }

@router.delete("/me", status_code=status.HTTP_200_OK)
async def delete_account(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Soft delete
    user.deleted_at = datetime.utcnow()
    await db.commit()
    
    # Schedule background purge (Celery or cron)
    # purge_user_data.apply_async(args=[user.id], eta=datetime.utcnow() + timedelta(days=30))
    
    return {
        "deleted": True,
        "message": "Account scheduled for deletion in 30 days",
        "purge_date": str(user.deleted_at + timedelta(days=30))
    }

from pydantic import BaseModel

class OnboardingData(BaseModel):
    currency: str

@router.post("/complete-onboarding")
async def complete_onboarding(
    data: OnboardingData,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    current_user.onboarding_completed = True
    current_user.preferred_currency = data.currency
    await db.commit()
    return {"message": "Onboarding completed", "preferred_currency": data.currency}

class ThemeUpdate(BaseModel):
    theme: str

@router.post("/theme")
async def update_theme(
    data: ThemeUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if data.theme not in ['light', 'dark', 'system']:
        raise HTTPException(status_code=400, detail="Invalid theme")
    current_user.theme = data.theme
    await db.commit()
    return {"message": "Theme updated", "theme": data.theme}
