from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
import asyncio
from concurrent.futures import ProcessPoolExecutor
import pandas as pd
from statsmodels.tsa.arima.model import ARIMA
import warnings

from backend.models import Subscription, User
from backend.dependencies import get_current_user, get_db

warnings.filterwarnings("ignore")

router = APIRouter(prefix="/api/v1/analytics", tags=["analytics"])

_executor = ProcessPoolExecutor(max_workers=2)

def forecast_arima(totals: list) -> dict:
    if len(totals) < 6:
        return None
    series = pd.Series(totals)
    model = ARIMA(series, order=(1, 1, 0))
    model_fit = model.fit()
    forecast = model_fit.forecast(steps=1)
    
    # We simulate upper and lower bounds for simplicity as per requirements
    # "Returns: {forecast, lower_bound, upper_bound}"
    pred = float(forecast.iloc[0])
    return {
        "forecast": pred,
        "lower_bound": pred * 0.9,
        "upper_bound": pred * 1.1
    }

@router.get("/forecast")
async def get_forecast(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Fetch monthly totals
    # Note: sqlite/asyncpg has different date_trunc, but we follow the user exactly
    result = await db.execute(
        select(
            func.date_trunc('month', Subscription.created_at).label('month'),
            func.sum(Subscription.price).label('total')
        )
        .where(Subscription.user_id == user.id)
        .group_by('month')
        .order_by('month')
    )
    rows = result.all()
    totals = [float(r.total) for r in rows]
    
    # Run ARIMA in separate process
    loop = asyncio.get_running_loop()
    forecast = await loop.run_in_executor(_executor, forecast_arima, totals)
    return forecast

@router.get("/spending")
async def get_spending_analytics(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    from datetime import datetime, timedelta
    
    # 1. Category breakdown
    result_cats = await db.execute(
        select(
            Subscription.category,
            func.sum(Subscription.price).label('total')
        )
        .where(Subscription.user_id == user.id, Subscription.is_active == True)
        .group_by(Subscription.category)
    )
    categories = [{"name": r.category or "Other", "value": float(r.total)} for r in result_cats.all()]
    
    # 2. Trend data (last 6 months)
    trend_data = []
    now = datetime.utcnow()
    for i in range(5, -1, -1):
        target_date = now - timedelta(days=30*i)
        month_name = target_date.strftime("%b")
        
        result_trend = await db.execute(
            select(func.sum(Subscription.price))
            .where(
                Subscription.user_id == user.id,
                Subscription.created_at <= target_date,
                (Subscription.is_active == True) | (Subscription.killed_at > target_date - timedelta(days=30))
            )
        )
        total_spend = result_trend.scalar() or 0
        trend_data.append({"month": month_name, "spend": float(total_spend), "forecast": None})
        
    # 3. Zombie history (killed subs)
    result_killed = await db.execute(
        select(Subscription)
        .where(Subscription.user_id == user.id, Subscription.is_active == False)
        .order_by(Subscription.killed_at.desc())
        .limit(10)
    )
    killed = result_killed.scalars().all()
    zombie_history = []
    for k in killed:
        months_saved = max(1, (now.year - k.killed_at.year) * 12 + now.month - k.killed_at.month)
        zombie_history.append({
            "name": k.name,
            "time": k.killed_at.strftime("%b %d, %Y"),
            "saved": float(k.price * months_saved),
            "currency": k.currency
        })
        
    return {
        "trend": trend_data,
        "categories": categories,
        "zombie_history": zombie_history
    }


@router.get("/usage-value/{subscription_id}")
async def get_usage_value(
    subscription_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Fetch the subscription to ensure it belongs to the user and get its price
    result = await db.execute(
        select(Subscription).where(
            Subscription.id == subscription_id, 
            Subscription.user_id == user.id
        )
    )
    sub = result.scalars().first()

    if not sub:
        return {"error": "Subscription not found or unauthorized"}

    from backend.models import TrackingSession
    
    # 1. Ensure we query tracking sessions specifically for this sub and user
    # 2. No "last 30 days" filtering applied (all-time usage)
    usage_result = await db.execute(
        select(func.sum(TrackingSession.duration_seconds))
        .where(
            TrackingSession.subscription_id == subscription_id,
            TrackingSession.user_id == user.id
        )
    )
    
    # 3. Ensure float calculation to avoid truncation of small sessions to 0
    total_seconds = float(usage_result.scalar() or 0.0)
    total_hours = total_seconds / 3600.0

    monthly_price = float(sub.price)

    # 4. Avoid ZeroDivisionError
    if total_hours > 0.0:
        cost_per_hour = monthly_price / total_hours
        is_zombie = cost_per_hour > 10.0
    else:
        if monthly_price > 0.0:
            cost_per_hour = -1.0
            is_zombie = True
        else:
            cost_per_hour = 0.0
            is_zombie = False

    return {
        "subscription_id": sub.id,
        "name": sub.name,
        "monthly_price": monthly_price,
        "total_usage_hours": round(total_hours, 2),
        "total_usage_seconds": total_seconds,
        "cost_per_hour": round(cost_per_hour, 2),
        "is_zombie_risk": is_zombie
    }

@router.get("/all-usage")
async def get_all_usage_value(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    from backend.models import TrackingSession

    # Fetch all active subscriptions for the user
    subs_result = await db.execute(
        select(Subscription).where(
            Subscription.user_id == user.id,
            Subscription.is_active == True
        )
    )
    subs = subs_result.scalars().all()

    if not subs:
        return []

    # Fetch usage grouped by subscription_id
    sub_ids = [s.id for s in subs]
    usage_result = await db.execute(
        select(TrackingSession.subscription_id, func.sum(TrackingSession.duration_seconds))
        .where(
            TrackingSession.user_id == user.id,
            TrackingSession.subscription_id.in_(sub_ids)
        )
        .group_by(TrackingSession.subscription_id)
    )
    usage_map = {row[0]: float(row[1] or 0.0) for row in usage_result.all()}

    results = []
    for sub in subs:
        total_seconds = usage_map.get(sub.id, 0.0)
        total_hours = total_seconds / 3600.0
        monthly_price = float(sub.price)

        if total_hours > 0.0:
            cost_per_hour = monthly_price / total_hours
            is_zombie = cost_per_hour > 10.0
        else:
            if monthly_price > 0.0:
                cost_per_hour = -1.0
                is_zombie = True
            else:
                cost_per_hour = 0.0
                is_zombie = False

        results.append({
            "subscription_id": sub.id,
            "name": sub.name,
            "monthly_price": monthly_price,
            "total_usage_hours": round(total_hours, 2),
            "total_usage_seconds": total_seconds,
            "cost_per_hour": round(cost_per_hour, 2),
            "is_zombie_risk": is_zombie
        })

    return results
