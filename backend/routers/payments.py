import hmac
import hashlib
import json
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import Optional
import razorpay

from backend.dependencies import get_current_user, get_db
from backend.models import User, Payment, Subscription, MobileSubscription, WebhookEvent
from backend.schemas import PaymentCreate, PaymentVerify, PaymentOut
from backend.config import settings

router = APIRouter(prefix="/api/v1/payments", tags=["payments"])

def get_razorpay_client():
    if not settings.razorpay_key_id or not settings.razorpay_key_secret:
        raise HTTPException(status_code=500, detail="Razorpay keys not configured")
    return razorpay.Client(auth=(settings.razorpay_key_id, settings.razorpay_key_secret))

@router.post("/create-order", response_model=dict)
async def create_order(
    payment_in: PaymentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not payment_in.subscription_id and not payment_in.mobile_subscription_id:
        raise HTTPException(status_code=400, detail="Must provide subscription_id or mobile_subscription_id")

    amount = 0.0
    if payment_in.mobile_subscription_id:
        result = await db.execute(
            select(MobileSubscription).filter(
                MobileSubscription.id == payment_in.mobile_subscription_id,
                MobileSubscription.user_id == current_user.id
            )
        )
        sub = result.scalars().first()
        if not sub:
            raise HTTPException(status_code=404, detail="Mobile Subscription not found")
        amount = sub.price
    else:
        result = await db.execute(
            select(Subscription).filter(
                Subscription.id == payment_in.subscription_id,
                Subscription.user_id == current_user.id
            )
        )
        sub = result.scalars().first()
        if not sub:
            raise HTTPException(status_code=404, detail="Subscription not found")
        amount = sub.price

    if amount <= 0:
        raise HTTPException(status_code=400, detail="Invalid amount")

    # Razorpay amount is in paise
    amount_in_paise = int(amount * 100)

    client = get_razorpay_client()
    try:
        order = client.order.create({
            "amount": amount_in_paise,
            "currency": "INR",
            "receipt": f"receipt_{current_user.id}"
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    payment = Payment(
        user_id=current_user.id,
        mobile_subscription_id=payment_in.mobile_subscription_id,
        subscription_id=payment_in.subscription_id,
        razorpay_order_id=order["id"],
        amount=amount,
        status="created"
    )
    db.add(payment)
    await db.commit()

    return {
        "order_id": order["id"],
        "key_id": settings.razorpay_key_id,
        "amount": amount,
        "currency": "INR",
        "prefill_email": current_user.email
    }

@router.post("/verify")
async def verify_payment(
    verify_in: PaymentVerify,
    db: AsyncSession = Depends(get_db)
):
    client = get_razorpay_client()
    try:
        client.utility.verify_payment_signature({
            'razorpay_order_id': verify_in.razorpay_order_id,
            'razorpay_payment_id': verify_in.razorpay_payment_id,
            'razorpay_signature': verify_in.razorpay_signature
        })
    except razorpay.errors.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")

    result = await db.execute(
        select(Payment).filter(Payment.razorpay_order_id == verify_in.razorpay_order_id)
    )
    payment = result.scalars().first()

    if not payment:
        raise HTTPException(status_code=404, detail="Payment record not found")

    if payment.status in ["paid", "recharge_pending"]:
        return {"status": "already_processed"}

    payment.razorpay_payment_id = verify_in.razorpay_payment_id
    payment.razorpay_signature = verify_in.razorpay_signature
    payment.status = "recharge_pending"

    await db.commit()
    
    # Stub for future BBPS integration
    # fulfill_recharge(payment.id)
    
    return {"status": "success", "message": "Payment verified and recharge pending"}

@router.post("/webhook")
async def razorpay_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    if not settings.razorpay_webhook_secret:
        raise HTTPException(status_code=500, detail="Webhook secret not configured")

    # 1. Read raw body as bytes first
    raw_body = await request.body()
    signature = request.headers.get("x-razorpay-signature")
    event_id = request.headers.get("x-razorpay-event-id")

    if not signature or not event_id:
        raise HTTPException(status_code=400, detail="Missing signature or event ID")

    # 2. Verify signature strictly
    client = get_razorpay_client()
    try:
        client.utility.verify_webhook_signature(raw_body.decode("utf-8"), signature, settings.razorpay_webhook_secret)
    except razorpay.errors.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")

    # 3. Deduplication via WebhookEvent
    result = await db.execute(select(WebhookEvent).filter(WebhookEvent.razorpay_event_id == event_id))
    if result.scalars().first():
        # Already processed
        return {"status": "ok", "message": "Already processed"}

    # 4. Parse JSON ONLY AFTER signature is verified
    try:
        data = json.loads(raw_body)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON body")

    event = data.get("event")
    if event not in ["payment.captured", "payment.failed"]:
        # Record event and return 200 fast
        db.add(WebhookEvent(razorpay_event_id=event_id, event_type=event or "unknown"))
        await db.commit()
        return {"status": "ok", "message": "Ignored event type"}

    payload = data.get("payload", {}).get("payment", {}).get("entity", {})
    order_id = payload.get("order_id")
    payment_id = payload.get("id")
    
    if not order_id:
        # Malformed event
        return {"status": "ok", "message": "Missing order_id"}

    # Add to WebhookEvent to prevent duplicate processing
    db.add(WebhookEvent(razorpay_event_id=event_id, event_type=event))

    # Find the corresponding payment record
    result = await db.execute(select(Payment).filter(Payment.razorpay_order_id == order_id))
    payment = result.scalars().first()
    
    if not payment:
        await db.commit()
        return {"status": "ok", "message": "Payment record not found"}

    # 5. Idempotent status update
    if event == "payment.captured":
        if payment.status not in ["paid", "recharge_pending"]:
            payment.status = "recharge_pending"
            payment.razorpay_payment_id = payment_id
    elif event == "payment.failed":
        if payment.status != "failed":
            payment.status = "failed"
            payment.razorpay_payment_id = payment_id

    # 6. Commit and return fast
    await db.commit()
    return {"status": "ok"}
