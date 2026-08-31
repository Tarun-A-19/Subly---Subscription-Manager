from sqlalchemy import Column, Integer, BigInteger, String, Float, Boolean, ForeignKey, DateTime, Text, JSON, func, CHAR
from datetime import datetime
from sqlalchemy.orm import relationship
from backend.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    plan = Column(String, default="free")  # 'free' | 'pro' | 'team'
    created_at = Column(DateTime, server_default=func.now())
    # FIX #6: Soft deletion — NULL means active, timestamped means deleted
    deleted_at = Column(DateTime, nullable=True, default=None)

    # Gmail OAuth fields
    gmail_connected = Column(Boolean, default=False)
    gmail_access_token = Column(Text, nullable=True)
    gmail_refresh_token = Column(Text, nullable=True)
    gmail_email = Column(String(255), nullable=True)

    is_admin = Column(Boolean, default=False, server_default='false')

    # Onboarding
    onboarding_completed = Column(Boolean, default=False, server_default='false')
    preferred_currency = Column(String(3), default='INR', server_default='INR')
    theme = Column(String(10), default='system', server_default='system')

    # Removed cascade="all, delete-orphan" — soft-delete preserves data
    subscriptions = relationship("Subscription", back_populates="user")
    budget_alerts = relationship("BudgetAlert", back_populates="user")
    detected_subscriptions = relationship("DetectedSubscription", back_populates="user", cascade="all, delete")
    tracking_sessions = relationship("TrackingSession", back_populates="user", cascade="all, delete")
    mobile_subscriptions = relationship("MobileSubscription", back_populates="user", cascade="all, delete")

class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(100), nullable=False)
    price = Column(Float, nullable=False)
    billing_cycle = Column(String(20), nullable=False)
    category = Column(String(50))
    currency = Column(CHAR(3), default="INR")
    is_zombie = Column(Boolean, default=False)
    zombie_confidence = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    payable_in_subly = Column(Boolean, default=False)
    merchant_upi_vpa = Column(String(255), nullable=True)
    killed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="subscriptions")
    usage_events = relationship("UsageEvent", back_populates="subscription", cascade="all, delete-orphan")

class UsageEvent(Base):
    __tablename__ = "usage_events"

    id = Column(Integer, primary_key=True, index=True)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id", ondelete="CASCADE"), nullable=False)
    session_start = Column(DateTime, server_default=func.now())
    session_end = Column(DateTime, nullable=True)
    duration_seconds = Column(Integer, nullable=True)
    source = Column(String(30), default="manual")

    subscription = relationship("Subscription", back_populates="usage_events")

class BudgetAlert(Base):
    __tablename__ = "budget_alerts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    limit_usd = Column(Float, nullable=False)
    notify_pct = Column(Integer, default=90)

    user = relationship("User", back_populates="budget_alerts")


class DetectedSubscription(Base):
    """Subscriptions auto-detected via desktop/mobile/gmail before user confirmation."""
    __tablename__ = "detected_subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    name = Column(String(100), nullable=False)
    source = Column(String(20), nullable=False)  # "desktop" | "mobile" | "gmail"
    estimated_price = Column(Float, nullable=True)
    currency = Column(String(3), default="INR")
    confidence = Column(Float, default=0.5)  # 0.0 – 1.0
    confirmed = Column(Boolean, default=False)
    rejected = Column(Boolean, default=False)
    raw_data = Column(Text, nullable=True)  # JSON metadata
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="detected_subscriptions")


class TrackingSession(Base):
    """Raw sessions received from desktop agent or mobile app."""
    __tablename__ = "tracking_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    subscription_id = Column(Integer, ForeignKey("subscriptions.id", ondelete="SET NULL"), nullable=True)
    service_name = Column(String(100), nullable=False)
    process_name = Column(String(200), nullable=True)
    window_title = Column(String, nullable=True)
    start_time = Column(BigInteger, nullable=False)  # Unix ms
    end_time = Column(BigInteger, nullable=True)
    duration_seconds = Column(Integer, nullable=True)
    source = Column(String(10), default="desktop")  # "desktop" | "mobile"
    synced_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="tracking_sessions")
    subscription = relationship("Subscription")


class MobileSubscription(Base):
    """Tracks user's mobile plan separately from streaming subscriptions."""
    __tablename__ = "mobile_subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    carrier = Column(String(20), nullable=False)  # jio/airtel/vi/bsnl
    plan_id = Column(String(50), nullable=True)   # e.g. jio_349
    phone_number = Column(String(15), nullable=False)
    plan_type = Column(String(10), default="prepaid")
    price = Column(Float, nullable=False)
    data_per_day = Column(Float, default=2.0)
    validity_days = Column(Integer, default=28)
    ott_included = Column(JSON, default=list)
    recharge_date = Column(DateTime, nullable=True)
    next_due_date = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    auto_renew = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="mobile_subscriptions")

class SubscriptionEvent(Base):
    """Logs significant actions for a user's subscriptions (Recent Actions feed)."""
    __tablename__ = "subscription_events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id", ondelete="CASCADE"), nullable=True)
    event_type = Column(String(50), nullable=False) # e.g. "Detected via Gmail", "Cancelled", "Added"
    title = Column(String(100), nullable=False)
    is_zombie = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")
    subscription = relationship("Subscription")

class ContentFeedback(Base):
    """Stores user ratings for content recommendations."""
    __tablename__ = "content_feedback"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    tmdb_id = Column(Integer, nullable=False)
    rating = Column(Integer, nullable=False) # e.g., 1 for thumbs up, -1 for thumbs down
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")

class Payment(Base):
    """Tracks Razorpay payments for recharges/subscriptions."""
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    mobile_subscription_id = Column(Integer, ForeignKey("mobile_subscriptions.id", ondelete="SET NULL"), nullable=True)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id", ondelete="SET NULL"), nullable=True)
    razorpay_order_id = Column(String(100), unique=True, index=True, nullable=False)
    razorpay_payment_id = Column(String(100), unique=True, index=True, nullable=True)
    razorpay_signature = Column(String(200), nullable=True)
    amount = Column(Float, nullable=False) # stored in INR
    status = Column(String(50), default="created") # created, paid, failed, recharge_pending, recharge_failed
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")
    mobile_subscription = relationship("MobileSubscription")
    subscription = relationship("Subscription")

class WebhookEvent(Base):
    """Tracks processed Razorpay webhook events to prevent duplicate processing."""
    __tablename__ = "webhook_events"

    id = Column(Integer, primary_key=True, index=True)
    razorpay_event_id = Column(String(255), unique=True, index=True, nullable=False)
    event_type = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)