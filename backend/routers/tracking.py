from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta

from backend.dependencies import get_current_user, get_db
from backend.models import TrackingSession, Subscription, UsageEvent
from backend.schemas import TrackingSyncPayload
from backend.services.known_apps import match_app_name, match_process_to_service

router = APIRouter(prefix="/api/v1/tracking", tags=["tracking"])


@router.post("/sync")
async def sync_sessions(
    payload: TrackingSyncPayload,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Receive real usage sessions from desktop/mobile agent.
    Each session = one period where a specific app was in foreground.
    Match to subscription → create UsageEvent.
    """
    synced_count = 0
    matched_count = 0
    unmatched_apps = set()

    for session_data in payload.sessions:
        if not session_data.service_name:
            continue
        if session_data.duration_seconds and session_data.duration_seconds < 5:
            continue  # Ignore accidental flickers < 5 seconds

        print(f"DEBUG: Incoming -> App: {session_data.process_name} | Title: {session_data.window_title}")

        parent_service_name = match_process_to_service(session_data.process_name, session_data.window_title)
        
        print(f"DEBUG: Matcher returned -> {parent_service_name}")
        
        if not parent_service_name:
            # Fallback to general app matching
            match_dict = match_app_name(session_data.service_name)
            if match_dict:
                parent_service_name = match_dict["name"]

        tracking_session = TrackingSession(
            user_id=user.id,
            service_name=session_data.service_name,
            process_name=session_data.process_name,
            window_title=session_data.window_title,
            start_time=session_data.start_time,
            end_time=session_data.end_time,
            duration_seconds=session_data.duration_seconds or 0,
            source=session_data.source,
        )

        if parent_service_name:
            result = await db.execute(
                select(Subscription).where(
                    Subscription.user_id == user.id,
                    Subscription.name.ilike(f"%{parent_service_name}%"),
                    Subscription.is_active == True,
                )
            )
            existing_sub = result.scalars().first()
            
            print(f"DEBUG: DB Search found -> ID: {existing_sub.id if existing_sub else 'NONE'}")

            if existing_sub:
                tracking_session.subscription_id = existing_sub.id

                # Convert timestamps (handle ms vs seconds)
                start_ts = session_data.start_time
                if start_ts > 1e12:
                    start_ts = start_ts / 1000
                session_start_dt = datetime.utcfromtimestamp(start_ts)

                session_end_dt = None
                if session_data.end_time:
                    end_ts = session_data.end_time
                    if end_ts > 1e12:
                        end_ts = end_ts / 1000
                    session_end_dt = datetime.utcfromtimestamp(end_ts)

                usage_event = UsageEvent(
                    subscription_id=existing_sub.id,
                    session_start=session_start_dt,
                    session_end=session_end_dt,
                    duration_seconds=session_data.duration_seconds or 0,
                    source=f"auto_{session_data.source}",
                )
                db.add(usage_event)
                matched_count += 1
            else:
                unmatched_apps.add(parent_service_name)
        else:
            unmatched_apps.add(session_data.service_name)

        db.add(tracking_session)
        synced_count += 1

    await db.commit()

    return {
        "synced": synced_count,
        "matched_to_subscriptions": matched_count,
        "unmatched_services": list(unmatched_apps)[:10]
    }


@router.get("/history")
async def get_tracking_history(
    limit: int = 50,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return the most recent tracking sessions for the authenticated user."""
    result = await db.execute(
        select(TrackingSession)
        .where(TrackingSession.user_id == user.id)
        .order_by(TrackingSession.synced_at.desc())
        .limit(limit)
    )
    sessions = result.scalars().all()

    return {
        "sessions": [
            {
                "id": s.id,
                "service_name": s.service_name,
                "process_name": s.process_name,
                "duration_seconds": s.duration_seconds,
                "source": s.source,
                "synced_at": s.synced_at.isoformat() if s.synced_at else None,
            }
            for s in sessions
        ]
    }


@router.get("/stats")
async def get_tracking_stats(
    days: int = 30,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return real usage statistics per service for the last N days."""
    since = datetime.utcnow() - timedelta(days=days)

    result = await db.execute(
        select(
            TrackingSession.service_name,
            func.sum(TrackingSession.duration_seconds).label('total_seconds'),
            func.count(TrackingSession.id).label('session_count'),
            func.max(TrackingSession.synced_at).label('last_seen')
        )
        .where(
            TrackingSession.user_id == user.id,
            TrackingSession.synced_at >= since
        )
        .group_by(TrackingSession.service_name)
        .order_by(func.sum(TrackingSession.duration_seconds).desc())
    )
    rows = result.all()

    if not rows:
        return {
            "period_days": days,
            "has_data": False,
            "message": "No usage data yet. Install the desktop agent to start tracking.",
            "services": []
        }

    return {
        "period_days": days,
        "has_data": True,
        "services": [
            {
                "service_name": row.service_name,
                "total_seconds": int(row.total_seconds or 0),
                "total_minutes": round((row.total_seconds or 0) / 60, 1),
                "total_hours": round((row.total_seconds or 0) / 3600, 2),
                "session_count": row.session_count,
                "last_seen": row.last_seen.isoformat() if row.last_seen else None,
                "formatted": _format_duration(int(row.total_seconds or 0))
            }
            for row in rows
        ]
    }


def _format_duration(seconds: int) -> str:
    """Convert seconds to human readable: '2h 34m' or '45m' or '< 1m'"""
    if seconds < 60:
        return "< 1m"
    minutes = seconds // 60
    hours = minutes // 60
    remaining_minutes = minutes % 60
    if hours > 0:
        return f"{hours}h {remaining_minutes}m" if remaining_minutes else f"{hours}h"
    return f"{minutes}m"


from pydantic import BaseModel
from typing import List
from backend.services.usage_seeder import seed_usage_for_subscription

class SeedEstimate(BaseModel):
    subscription_id: int
    service_name: str
    weekly_hours: float

class SeedUsageRequest(BaseModel):
    estimates: List[SeedEstimate]

@router.post("/seed-usage")
async def seed_usage(
    req: SeedUsageRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    total_sessions = 0
    for est in req.estimates:
        # Verify ownership
        result = await db.execute(select(Subscription).filter(Subscription.id == est.subscription_id, Subscription.user_id == current_user.id))
        sub = result.scalars().first()
        if sub:
            count = await seed_usage_for_subscription(db, current_user.id, sub.id, est.service_name, est.weekly_hours)
            total_sessions += count
    return {"message": "Usage seeded successfully", "sessions_created": total_sessions}
