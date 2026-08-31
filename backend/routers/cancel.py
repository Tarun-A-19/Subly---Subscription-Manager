"""Cancel subscription router — guided cancellation flow."""

from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession

from backend.dependencies import get_current_user, get_db
from backend.models import User, Subscription
from backend.services.cancel_instructions import get_cancel_instructions

router = APIRouter(prefix="/api/v1/cancel", tags=["cancel"])


@router.get("/instructions/{service_name}")
async def get_instructions(service_name: str):
    """Get step-by-step cancellation instructions for a service."""
    instructions = get_cancel_instructions(service_name)
    return instructions


@router.post("/confirm/{subscription_id}")
async def confirm_cancellation(
    subscription_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Mark a subscription as cancelled in Subly."""
    sub = await db.get(Subscription, subscription_id)
    if not sub or sub.user_id != user.id:
        raise HTTPException(404, "Subscription not found")

    sub.is_active = False
    sub.killed_at = datetime.utcnow()
    await db.commit()

    return {
        "cancelled": True,
        "subscription_id": subscription_id,
        "name": sub.name,
        "message": f"{sub.name} has been marked as cancelled."
    }
