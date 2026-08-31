from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from datetime import datetime
from typing import Optional

from ..dependencies import get_admin_user, get_db
from ..models import User, Subscription, UsageEvent, DetectedSubscription, TrackingSession

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


@router.get("/stats")
async def admin_stats(
    admin=Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Real stats from actual database — no fake numbers."""
    total_users = (await db.execute(select(func.count(User.id)))).scalar()
    total_subs = (await db.execute(
        select(func.count(Subscription.id)).where(Subscription.is_active == True)
    )).scalar()
    total_killed = (await db.execute(
        select(func.count(Subscription.id)).where(Subscription.is_active == False)
    )).scalar()
    gmail_connected = (await db.execute(
        select(func.count(User.id)).where(User.gmail_connected == True)
    )).scalar()
    total_tracking = (await db.execute(
        select(func.count(TrackingSession.id))
    )).scalar()

    return {
        "total_users": total_users,
        "active_subscriptions": total_subs,
        "killed_subscriptions": total_killed,
        "users_with_gmail": gmail_connected,
        "tracking_sessions": total_tracking,
        "generated_at": datetime.utcnow().isoformat(),
    }


@router.get("/users")
async def list_users(
    page: int = 1,
    limit: int = 50,
    search: Optional[str] = None,
    admin=Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """List all users with their subscription counts."""
    offset = (page - 1) * limit

    query = select(User).offset(offset).limit(limit).order_by(User.created_at.desc())
    if search:
        query = query.where(User.email.ilike(f"%{search}%"))

    result = await db.execute(query)
    users = result.scalars().all()

    # Get subscription counts per user
    user_data = []
    for user in users:
        sub_count = (await db.execute(
            select(func.count(Subscription.id)).where(
                Subscription.user_id == user.id,
                Subscription.is_active == True,
            )
        )).scalar()
        session_count = (await db.execute(
            select(func.count(TrackingSession.id)).where(
                TrackingSession.user_id == user.id
            )
        )).scalar()

        user_data.append({
            "id": user.id,
            "email": user.email,
            "plan": user.plan,
            "is_admin": getattr(user, 'is_admin', False),
            "gmail_connected": getattr(user, 'gmail_connected', False),
            "active_subscriptions": sub_count,
            "tracking_sessions": session_count,
            "created_at": user.created_at.isoformat() if user.created_at else None,
            "deleted_at": user.deleted_at.isoformat() if getattr(user, 'deleted_at', None) else None,
        })

    # Total count for pagination
    count_q = select(func.count(User.id))
    if search:
        count_q = count_q.where(User.email.ilike(f"%{search}%"))
    total = (await db.execute(count_q)).scalar()

    return {
        "users": user_data,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": max(1, (total + limit - 1) // limit),
    }


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    admin=Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Permanently delete a user and ALL their data. Irreversible."""
    if user_id == admin.id:
        raise HTTPException(400, "Cannot delete your own admin account")

    target_user = await db.get(User, user_id)
    if not target_user:
        raise HTTPException(404, "User not found")

    if getattr(target_user, 'is_admin', False):
        raise HTTPException(403, "Cannot delete another admin account")

    email = target_user.email

    # Delete all user data in correct order (FK constraints)
    subs_result = await db.execute(
        select(Subscription.id).where(Subscription.user_id == user_id)
    )
    sub_ids = [row[0] for row in subs_result.all()]

    if sub_ids:
        await db.execute(
            delete(UsageEvent).where(UsageEvent.subscription_id.in_(sub_ids))
        )

    await db.execute(
        delete(TrackingSession).where(TrackingSession.user_id == user_id)
    )
    await db.execute(
        delete(Subscription).where(Subscription.user_id == user_id)
    )
    await db.execute(
        delete(DetectedSubscription).where(DetectedSubscription.user_id == user_id)
    )

    await db.delete(target_user)
    await db.commit()

    return {
        "deleted": True,
        "user_id": user_id,
        "email": email,
        "message": f"User {email} and all their data permanently deleted.",
    }


@router.patch("/users/{user_id}/plan")
async def change_user_plan(
    user_id: int,
    plan: str,
    admin=Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Change a user's plan (free/pro/team)."""
    if plan not in ["free", "pro", "team"]:
        raise HTTPException(400, "Plan must be: free, pro, or team")

    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(404, "User not found")

    user.plan = plan
    await db.commit()
    return {"updated": True, "user_id": user_id, "new_plan": plan}


@router.patch("/users/{user_id}/toggle-admin")
async def toggle_admin(
    user_id: int,
    admin=Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Grant or revoke admin access."""
    if user_id == admin.id:
        raise HTTPException(400, "Cannot change your own admin status")

    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(404, "User not found")

    user.is_admin = not getattr(user, 'is_admin', False)
    await db.commit()
    return {"updated": True, "user_id": user_id, "is_admin": user.is_admin}
