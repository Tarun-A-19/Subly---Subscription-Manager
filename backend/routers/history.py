from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import Optional, List
import math

from backend.models import User, Payment, SubscriptionEvent, Subscription, MobileSubscription
from backend.dependencies import get_current_user, get_db

router = APIRouter(prefix="/api/v1/history", tags=["history"])

@router.get("")
async def get_history(
    type: Optional[str] = Query("all", description="all | payment | subscription_event"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    offset = (page - 1) * limit
    # We need to fetch enough items from both to ensure we can sort and paginate correctly.
    # The simplest reliable way without UNION ALL is to fetch limit*page from both,
    # sort them in Python, and slice. Since limit*page is small (e.g. 100), it's fast.
    fetch_limit = offset + limit

    payments = []
    events = []

    if type in ["all", "payment"]:
        res_pay = await db.execute(
            select(Payment)
            .options(selectinload(Payment.subscription), selectinload(Payment.mobile_subscription))
            .filter(Payment.user_id == current_user.id)
            .order_by(Payment.created_at.desc())
            .limit(fetch_limit)
        )
        payments = res_pay.scalars().all()

    if type in ["all", "subscription_event"]:
        res_evt = await db.execute(
            select(SubscriptionEvent)
            .options(selectinload(SubscriptionEvent.subscription))
            .filter(SubscriptionEvent.user_id == current_user.id)
            .order_by(SubscriptionEvent.created_at.desc())
            .limit(fetch_limit)
        )
        events = res_evt.scalars().all()

    # Total counts for pagination
    total_items = 0
    if type in ["all", "payment"]:
        from sqlalchemy import func
        c1 = await db.execute(select(func.count(Payment.id)).filter(Payment.user_id == current_user.id))
        total_items += c1.scalar()
    if type in ["all", "subscription_event"]:
        from sqlalchemy import func
        c2 = await db.execute(select(func.count(SubscriptionEvent.id)).filter(SubscriptionEvent.user_id == current_user.id))
        total_items += c2.scalar()

    # Transform to uniform shape
    unified_list = []
    for p in payments:
        if p.mobile_subscription_id and p.mobile_subscription:
            subtype = "upi_merchant_payment" if "merchant" in str(p.mobile_subscription.carrier).lower() else "recharge"
            title = f"Payment for {p.mobile_subscription.carrier.capitalize()}"
            related_id = p.mobile_subscription_id
            related_name = p.mobile_subscription.carrier.capitalize()
        elif p.subscription_id and p.subscription:
            subtype = "upi_merchant_payment" if p.subscription.payable_in_subly else "payment"
            title = f"Payment for {p.subscription.name}"
            related_id = p.subscription_id
            related_name = p.subscription.name
        else:
            subtype = "payment"
            title = "Payment"
            related_id = None
            related_name = None

        unified_list.append({
            "id": f"pay_{p.id}",
            "type": "payment",
            "subtype": subtype,
            "title": title,
            "amount": p.amount,
            "status": p.status,
            "timestamp": p.created_at.isoformat() + "Z" if p.created_at else None,
            "related_id": related_id,
            "related_name": related_name,
            "raw_timestamp": p.created_at
        })

    for e in events:
        status = "active"
        if e.is_zombie:
            status = "zombie"
        elif e.event_type.lower() == "cancelled":
            status = "cancelled"

        unified_list.append({
            "id": f"evt_{e.id}",
            "type": "subscription_event",
            "subtype": e.event_type,
            "title": e.title,
            "amount": None,
            "status": status,
            "timestamp": e.created_at.isoformat() + "Z" if e.created_at else None,
            "related_id": e.subscription_id,
            "related_name": e.subscription.name if e.subscription else None,
            "raw_timestamp": e.created_at
        })

    # Sort descending by timestamp
    unified_list.sort(key=lambda x: x["raw_timestamp"].timestamp() if x["raw_timestamp"] else 0, reverse=True)

    # Slice for the requested page
    paginated = unified_list[offset:offset+limit]

    # Remove raw_timestamp before returning
    for item in paginated:
        del item["raw_timestamp"]

    return {
        "items": paginated,
        "total": total_items,
        "page": page,
        "pages": math.ceil(total_items / limit) if limit > 0 else 0
    }
