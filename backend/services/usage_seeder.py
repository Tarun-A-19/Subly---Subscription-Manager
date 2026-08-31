import random
from datetime import datetime, timedelta
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from backend.models import TrackingSession, Subscription

def generate_synthetic_sessions(
    user_id: int,
    subscription_id: int,
    service_name: str,
    weekly_hours: float,
    days_back: int = 90
) -> List[TrackingSession]:
    sessions = []
    now = datetime.utcnow()
    
    if weekly_hours <= 0:
        return sessions
        
    daily_avg_seconds = (weekly_hours * 3600) / 7.0
    
    for i in range(days_back):
        target_date = now - timedelta(days=i)
        
        # Weekend multiplier (more usage on weekends)
        is_weekend = target_date.weekday() >= 5
        multiplier = 1.5 if is_weekend else 0.8
        
        # Variance +/- 40%
        variance = random.uniform(0.6, 1.4)
        
        target_seconds = int(daily_avg_seconds * multiplier * variance)
        
        # Chance of zero-day
        if daily_avg_seconds < 1800 and random.random() < 0.3:
            continue # No usage this day
            
        # Split into 1-3 sessions
        num_sessions = random.randint(1, 3)
        seconds_per_session = target_seconds // num_sessions
        
        for j in range(num_sessions):
            if seconds_per_session < 60:
                continue
                
            # Random evening start time (e.g. 18:00 to 23:00)
            start_hour = random.randint(18, 23)
            start_minute = random.randint(0, 59)
            
            session_start = target_date.replace(hour=start_hour, minute=start_minute, second=0, microsecond=0)
            # Add some random offset
            session_start -= timedelta(hours=random.randint(0, 5))
            
            # To unix ms
            start_ms = int(session_start.timestamp() * 1000)
            end_ms = start_ms + (seconds_per_session * 1000)
            
            sessions.append(
                TrackingSession(
                    user_id=user_id,
                    subscription_id=subscription_id,
                    service_name=service_name,
                    start_time=start_ms,
                    end_time=end_ms,
                    duration_seconds=seconds_per_session,
                    source="desktop",
                    synced_at=now
                )
            )
            
    return sessions

async def seed_usage_for_subscription(
    db: AsyncSession,
    user_id: int,
    subscription_id: int,
    service_name: str,
    weekly_hours: float
) -> int:
    sessions = generate_synthetic_sessions(user_id, subscription_id, service_name, weekly_hours)
    
    # Bulk insert
    db.add_all(sessions)
    await db.commit()
    return len(sessions)
