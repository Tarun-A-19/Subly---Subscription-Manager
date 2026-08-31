from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
import datetime

from backend.models import Subscription, User, SubscriptionEvent
from backend.dependencies import get_current_user, get_db
from backend.schemas import SubscriptionCreate, SubscriptionOut

router = APIRouter(prefix="/api/v1/subscriptions", tags=["subscriptions"])

@router.get("", response_model=List[SubscriptionOut])
async def get_subscriptions(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Subscription).filter(Subscription.user_id == current_user.id))
    return result.scalars().all()

@router.post("", response_model=SubscriptionOut, status_code=status.HTTP_201_CREATED)
async def create_subscription(sub_in: SubscriptionCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    sub = Subscription(
        user_id=current_user.id,
        name=sub_in.name,
        price=sub_in.price,
        billing_cycle=sub_in.billing_cycle,
        currency=sub_in.currency,
        category=sub_in.category,
        payable_in_subly=sub_in.payable_in_subly,
        merchant_upi_vpa=sub_in.merchant_upi_vpa
    )
    db.add(sub)
    await db.flush() # to get sub.id

    event = SubscriptionEvent(
        user_id=current_user.id,
        subscription_id=sub.id,
        event_type="Added",
        title=f"Manually added {sub.name}",
        is_zombie=False
    )
    db.add(event)
    await db.commit()
    await db.refresh(sub)
    return sub

@router.post("/{sub_id}/kill", status_code=status.HTTP_200_OK)
async def kill_subscription(sub_id: int, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Subscription).filter(Subscription.id == sub_id, Subscription.user_id == current_user.id))
    sub = result.scalars().first()
    
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
        
    sub.is_active = False
    sub.killed_at = datetime.datetime.utcnow()

    event = SubscriptionEvent(
        user_id=current_user.id,
        subscription_id=sub.id,
        event_type="Cancelled",
        title=f"Cancelled {sub.name}",
        is_zombie=sub.is_zombie
    )
    db.add(event)
    await db.commit()
    await db.refresh(sub)
    return sub

@router.post("/{sub_id}/restore", status_code=status.HTTP_200_OK)
async def restore_subscription(sub_id: int, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Subscription).filter(Subscription.id == sub_id, Subscription.user_id == current_user.id))
    sub = result.scalars().first()
    
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
        
    sub.is_active = True
    sub.killed_at = None

    event = SubscriptionEvent(
        user_id=current_user.id,
        subscription_id=sub.id,
        event_type="Restored",
        title=f"Restored {sub.name}",
        is_zombie=sub.is_zombie
    )
    db.add(event)
    await db.commit()
    await db.refresh(sub)
    await db.refresh(sub)
    return sub

@router.post("/{sub_id}/pay")
async def pay_subscription(sub_id: int, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Subscription).filter(Subscription.id == sub_id, Subscription.user_id == current_user.id))
    sub = result.scalars().first()
    
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
        
    if not sub.payable_in_subly:
        raise HTTPException(status_code=400, detail="This subscription is not payable in Subly")
        
    # Simulate payment processing delay (simulating Razorpay webhook verification)
    import asyncio
    await asyncio.sleep(2)
    
    # Log payment event
    event = SubscriptionEvent(
        user_id=current_user.id,
        subscription_id=sub.id,
        event_type="Payment",
        title=f"Paid ₹{sub.price} to {sub.name}",
        is_zombie=sub.is_zombie
    )
    db.add(event)
    await db.commit()
    await db.refresh(sub)
    return {"status": "success", "message": "Payment successful"}

@router.get("/events")
async def get_subscription_events(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SubscriptionEvent)
        .filter(SubscriptionEvent.user_id == current_user.id)
        .order_by(SubscriptionEvent.created_at.desc())
        .limit(10)
    )
    events = result.scalars().all()
    
    # Retroactively populate
    if not events:
        sub_result = await db.execute(select(Subscription).filter(Subscription.user_id == current_user.id))
        subs = sub_result.scalars().all()
        for s in subs:
            evt = SubscriptionEvent(
                user_id=current_user.id,
                subscription_id=s.id,
                event_type="Added",
                title=f"Tracking {s.name}",
                is_zombie=s.is_zombie,
                created_at=s.created_at
            )
            db.add(evt)
        if subs:
            await db.commit()
            
            result = await db.execute(
                select(SubscriptionEvent)
                .filter(SubscriptionEvent.user_id == current_user.id)
                .order_by(SubscriptionEvent.created_at.desc())
                .limit(10)
            )
            events = result.scalars().all()
            
    return [{
        "id": e.id,
        "event_type": e.event_type,
        "title": e.title,
        "is_zombie": e.is_zombie,
        "time": e.created_at.isoformat()
    } for e in events]
