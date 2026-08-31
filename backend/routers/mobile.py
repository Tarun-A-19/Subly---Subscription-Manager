from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timedelta

from backend.dependencies import get_current_user, get_db
from backend.models import Subscription, User, MobileSubscription
from backend.services.mobile_plans import (
    MOBILE_PLANS, get_all_plans, get_plan_by_id, find_better_plans
)

router = APIRouter(prefix="/api/v1/mobile", tags=["mobile"])


# ─── Schemas ──────────────────────────────────────────────────────

class MobilePlanCreate(BaseModel):
    carrier: str            # "jio" | "airtel" | "vi" | "bsnl"
    plan_id: str            # e.g. "jio_349"
    phone_number: str       # User's mobile number
    plan_type: str = "prepaid"


# ─── Carrier & Plan Endpoints ────────────────────────────────────

@router.get("/carriers")
async def get_carriers():
    """Return list of supported carriers with their plan counts."""
    return {
        "carriers": [
            {
                "key": key,
                "name": data["name"],
                "color": data["color"],
                "plan_count": len(data["plans"]),
                "plan_types": list(set(p["type"] for p in data["plans"]))
            }
            for key, data in MOBILE_PLANS.items()
        ]
    }


@router.get("/plans/{carrier}")
async def get_carrier_plans(
    carrier: str,
    plan_type: str | None = None
):
    """Get all plans for a specific carrier."""
    plans = get_all_plans(carrier)
    if not plans:
        raise HTTPException(404, f"Carrier '{carrier}' not found")
    if plan_type:
        plans = [p for p in plans if p["type"] == plan_type]
    return {"carrier": carrier, "plans": plans, "total": len(plans)}


@router.get("/plans")
async def get_all_mobile_plans(
    plan_type: str | None = None,
    max_price: float | None = None,
    min_data_gb: float | None = None
):
    """Get all plans across all carriers with optional filters."""
    plans = get_all_plans()

    if plan_type:
        plans = [p for p in plans if p["type"] == plan_type]
    if max_price:
        plans = [p for p in plans if p["price"] <= max_price]
    if min_data_gb:
        plans = [p for p in plans if p.get("data_gb_per_day", 0) >= min_data_gb]

    plans.sort(key=lambda x: x["price"])
    return {"plans": plans, "total": len(plans)}


# ─── User's Mobile Subscriptions ─────────────────────────────────

def _days_until(dt):
    if not dt:
        return None
    delta = dt - datetime.utcnow()
    return max(0, delta.days)


@router.get("/my-plans")
async def get_my_mobile_plans(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's saved mobile subscriptions."""
    result = await db.execute(
        select(MobileSubscription).where(
            MobileSubscription.user_id == user.id,
            MobileSubscription.is_active == True
        )
    )
    plans = result.scalars().all()
    return {
        "mobile_plans": [
            {
                "id": p.id,
                "carrier": p.carrier,
                "plan_id": p.plan_id,
                "phone_number": p.phone_number,
                "plan_type": p.plan_type,
                "price": p.price,
                "data_per_day": p.data_per_day,
                "validity_days": p.validity_days,
                "ott_included": p.ott_included or [],
                "recharge_date": p.recharge_date.isoformat() if p.recharge_date else None,
                "next_due_date": p.next_due_date.isoformat() if p.next_due_date else None,
                "days_remaining": _days_until(p.next_due_date),
            }
            for p in plans
        ]
    }


@router.post("/add-mobile")
async def add_mobile_subscription(
    data: MobilePlanCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Add a mobile plan to track in Subly."""
    plan_info = get_plan_by_id(data.plan_id)
    if not plan_info:
        raise HTTPException(404, f"Plan '{data.plan_id}' not found")

    carrier_data = MOBILE_PLANS.get(data.carrier.lower())
    if not carrier_data:
        raise HTTPException(404, f"Carrier '{data.carrier}' not found")

    recharge_date = datetime.utcnow()
    next_due = recharge_date + timedelta(days=plan_info.get("validity_days", 28))

    mobile_sub = MobileSubscription(
        user_id=user.id,
        carrier=data.carrier.lower(),
        plan_id=data.plan_id,
        phone_number=data.phone_number,
        plan_type=data.plan_type,
        price=plan_info["price"],
        data_per_day=plan_info.get("data_gb_per_day", 2.0),
        validity_days=plan_info.get("validity_days", 28),
        ott_included=plan_info.get("ott_included", []),
        recharge_date=recharge_date,
        next_due_date=next_due,
    )
    db.add(mobile_sub)
    await db.commit()
    await db.refresh(mobile_sub)

    return {
        "added": True,
        "mobile_subscription_id": mobile_sub.id,
        "carrier": carrier_data["name"],
        "plan": plan_info,
        "phone_number": data.phone_number,
        "next_due_date": next_due.isoformat()
    }


@router.delete("/my-plans/{plan_id}")
async def remove_mobile_plan(
    plan_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Deactivate a mobile subscription."""
    mobile_sub = await db.get(MobileSubscription, plan_id)
    if not mobile_sub or mobile_sub.user_id != user.id:
        raise HTTPException(404, "Mobile subscription not found")
    mobile_sub.is_active = False
    await db.commit()
    return {"removed": True}


# ─── AI Plan Comparison ──────────────────────────────────────────

@router.post("/compare")
async def compare_and_recommend(
    request_data: dict,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    AI plan comparison — finds better plans than current.

    Body:
    {
      "current_plan_id": "jio_349",
      "current_carrier": "jio"
    }
    """
    current_plan_id = request_data.get("current_plan_id")
    current_carrier = request_data.get("current_carrier", "")

    current_plan = get_plan_by_id(current_plan_id) if current_plan_id else None

    if not current_plan:
        current_plan = {
            "price": request_data.get("price", 349),
            "data_gb_per_day": request_data.get("data_gb_per_day", 2.0),
            "ott_included": request_data.get("ott_included", []),
            "5g": request_data.get("has_5g", False)
        }

    # Get user's active streaming subscriptions
    result = await db.execute(
        select(Subscription).where(
            Subscription.user_id == user.id,
            Subscription.is_active == True,
            Subscription.category == "Entertainment"
        )
    )
    streaming_subs = [s.name for s in result.scalars().all()]

    better_plans = find_better_plans(
        current_price=current_plan["price"],
        current_carrier=current_carrier,
        current_data_gb_per_day=current_plan.get("data_gb_per_day", 2.0),
        current_ott=current_plan.get("ott_included", []),
        user_streaming_subs=streaming_subs,
        budget_flexibility=float(request_data.get("budget_flexibility", 1.3))
    )

    total_ott_cost = sum([
        179 if "prime" in s.lower() else
        149 if "netflix" in s.lower() else
        149 if "hotstar" in s.lower() else
        99 if "zee5" in s.lower() else 0
        for s in streaming_subs
    ])

    return {
        "current_plan": current_plan,
        "your_streaming_subscriptions": streaming_subs,
        "current_total_monthly": current_plan["price"] + total_ott_cost,
        "better_plans": better_plans,
        "analysis": {
            "current_effective_cost": current_plan["price"],
            "streaming_cost_not_bundled": total_ott_cost,
            "total_you_pay": current_plan["price"] + total_ott_cost,
            "potential_savings": max(
                0,
                (current_plan["price"] + total_ott_cost) -
                min(
                    [p["effective_price"] for p in better_plans],
                    default=current_plan["price"] + total_ott_cost
                )
            )
        }
    }
