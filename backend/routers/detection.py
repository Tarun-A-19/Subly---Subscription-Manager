from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta

from backend.dependencies import get_current_user, get_db
from backend.models import DetectedSubscription, Subscription, TrackingSession
from backend.schemas import DetectedSubscriptionOut, ConfirmDetectedIn
from backend.services.known_apps import match_app_name, match_domain
import os

GMAIL_CONFIGURED = bool(os.getenv("GOOGLE_CLIENT_ID") and os.getenv("GOOGLE_CLIENT_SECRET"))

router = APIRouter(prefix="/api/v1/detection", tags=["detection"])


# ── Category detection helper ───────────────────────────────────────────

def detect_category(name: str) -> str:
    """Infer a subscription category from its name."""
    name_lower = name.lower()
    categories = {
        "Entertainment": [
            "netflix", "hulu", "disney", "spotify", "apple music",
            "youtube", "twitch", "audible", "hbo", "paramount",
            "peacock", "crunchyroll",
        ],
        "Developer Tools": [
            "github", "linear", "vercel", "aws", "figma", "copilot",
        ],
        "Productivity": [
            "notion", "slack", "zoom", "dropbox", "grammarly",
            "1password", "lastpass", "dashlane", "google workspace",
        ],
        "Creative": ["adobe", "canva", "sketch", "midjourney"],
        "Health": ["headspace", "calm", "peloton", "strava"],
        "Education": [
            "coursera", "udemy", "skillshare", "masterclass", "duolingo",
        ],
        "Security": ["nordvpn", "expressvpn", "surfshark"],
    }
    for category, keywords in categories.items():
        if any(k in name_lower for k in keywords):
            return category
    return "Other"


# ── Endpoints ───────────────────────────────────────────────────────────

@router.get("/pending", response_model=list[DetectedSubscriptionOut])
async def get_pending(
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return all unconfirmed, non-rejected detected subscriptions for the user."""
    result = await db.execute(
        select(DetectedSubscription)
        .where(
            DetectedSubscription.user_id == user.id,
            DetectedSubscription.confirmed == False,
            DetectedSubscription.rejected == False,
        )
        .order_by(DetectedSubscription.confidence.desc())
    )
    return result.scalars().all()


@router.post("/confirm/{detection_id}")
async def confirm_detection(
    detection_id: int,
    data: ConfirmDetectedIn,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Confirm a detected subscription and create a real Subscription record."""
    detected = await db.get(DetectedSubscription, detection_id)
    if not detected or detected.user_id != user.id:
        raise HTTPException(404, "Detection not found")

    if detected.confirmed:
        raise HTTPException(400, "Already confirmed")

    new_sub = Subscription(
        user_id=user.id,
        name=detected.name,
        price=data.price,
        billing_cycle=data.billing_cycle,
        currency=data.currency,
        category=detect_category(detected.name),
    )
    db.add(new_sub)

    detected.confirmed = True
    await db.commit()
    await db.refresh(new_sub)

    return {"confirmed": True, "subscription_id": new_sub.id}


@router.post("/reject/{detection_id}")
async def reject_detection(
    detection_id: int,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark a detected subscription as rejected (user says 'Not mine')."""
    detected = await db.get(DetectedSubscription, detection_id)
    if not detected or detected.user_id != user.id:
        raise HTTPException(404, "Detection not found")

    detected.rejected = True
    await db.commit()
    return {"rejected": True}


@router.post("/gmail-scan")
async def trigger_gmail_scan(
    user = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Check if Gmail is connected
    if not getattr(user, 'gmail_connected', False):
        return {
            "scanned": False,
            "connected": False,
            "message": "Gmail not connected. Use /api/v1/gmail/authorize to connect.",
            "auth_url": "/api/v1/gmail/authorize"
        }

    # Run real scan
    from backend.services.gmail_scanner import scan_gmail_receipts
    detected_list = await scan_gmail_receipts(user.id, db)

    if not detected_list:
        return {
            "scanned": True,
            "connected": True,
            "new_detections": 0,
            "message": "No subscription receipts found in the last 12 months of your Gmail."
        }

    created = 0
    for item in detected_list:
        # Check for existing detection OR confirmed subscription
        existing_detection = await db.execute(
            select(DetectedSubscription).where(
                DetectedSubscription.user_id == user.id,
                DetectedSubscription.name == item["name"]
            )
        )
        existing_sub = await db.execute(
            select(Subscription).where(
                Subscription.user_id == user.id,
                Subscription.name == item["name"],
                Subscription.is_active == True
            )
        )

        # Skip if already confirmed as subscription
        if existing_sub.scalar_one_or_none():
            continue

        # Skip if already in detected list
        if existing_detection.scalar_one_or_none():
            continue

        db.add(DetectedSubscription(
            user_id=user.id,
            name=item["name"],
            source="gmail",
            estimated_price=item.get("price"),
            currency=user.preferred_currency,
            confidence=item.get("confidence", 0.9),
        ))
        created += 1

    await db.commit()

    return {
        "scanned": True,
        "connected": True,
        "new_detections": created,
        "total_found": len(detected_list),
        "message": f"Found {len(detected_list)} subscription(s) in your email. {created} new."
    }


# ── Real App Detection Endpoint ─────────────────────────────────────────

class AppsPresencePayload(BaseModel):
    installed_apps: list[str]
    browser_domains: list[str]
    source: str = "desktop"


@router.post("/apps-present")
async def report_apps_present(
    payload: AppsPresencePayload,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Receive list of REAL installed apps from desktop/mobile agent.
    Match against known subscription services.
    Create DetectedSubscription only for real matches.
    """
    detected_services = set()
    created = 0

    for app_name in payload.installed_apps:
        match = match_app_name(app_name)
        if match and match["name"] not in detected_services:
            detected_services.add(match["name"])

            existing = await db.execute(
                select(DetectedSubscription).where(
                    DetectedSubscription.user_id == user.id,
                    DetectedSubscription.name == match["name"],
                )
            )
            if not existing.scalar_one_or_none():
                price = match.get("avg_price_monthly_inr", match["avg_price_monthly"] * 83) if getattr(user, 'preferred_currency', 'USD') == 'INR' else match["avg_price_monthly"]
                db.add(DetectedSubscription(
                    user_id=user.id,
                    name=match["name"],
                    source=payload.source,
                    estimated_price=price,
                    currency=getattr(user, 'preferred_currency', 'USD'),
                    confidence=0.90,
                ))
                created += 1

    for domain in payload.browser_domains:
        match = match_domain(domain)
        if match and match["name"] not in detected_services:
            detected_services.add(match["name"])

            existing = await db.execute(
                select(DetectedSubscription).where(
                    DetectedSubscription.user_id == user.id,
                    DetectedSubscription.name == match["name"],
                )
            )
            if not existing.scalar_one_or_none():
                price = match.get("avg_price_monthly_inr", match["avg_price_monthly"] * 83) if getattr(user, 'preferred_currency', 'USD') == 'INR' else match["avg_price_monthly"]
                db.add(DetectedSubscription(
                    user_id=user.id,
                    name=match["name"],
                    source="browser",
                    estimated_price=price,
                    currency=getattr(user, 'preferred_currency', 'USD'),
                    confidence=0.75,
                ))
                created += 1

    await db.commit()
    return {
        "apps_checked": len(payload.installed_apps),
        "domains_checked": len(payload.browser_domains),
        "new_detections": created,
        "total_detected": len(detected_services)
    }


@router.get("/status")
async def detection_status(
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return detection status — what sources are connected."""
    recent_session = await db.execute(
        select(TrackingSession)
        .where(TrackingSession.user_id == user.id)
        .order_by(TrackingSession.synced_at.desc())
        .limit(1)
    )
    last_session = recent_session.scalar_one_or_none()

    desktop_connected = (
        last_session is not None and
        last_session.synced_at > datetime.utcnow() - timedelta(hours=24)
    )

    pending_count = await db.execute(
        select(func.count(DetectedSubscription.id)).where(
            DetectedSubscription.user_id == user.id,
            DetectedSubscription.confirmed == False,
            DetectedSubscription.rejected == False,
        )
    )

    return {
        "gmail_configured": GMAIL_CONFIGURED,
        "desktop_agent_connected": desktop_connected,
        "last_desktop_sync": last_session.synced_at.isoformat() if last_session else None,
        "pending_detections": pending_count.scalar()
    }
