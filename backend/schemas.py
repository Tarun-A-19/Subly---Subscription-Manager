from pydantic import BaseModel, EmailStr, field_validator, Field
from typing import Optional
from datetime import datetime

class UserCreate(BaseModel):
    email: str = Field(..., max_length=255)
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator('password')
    @classmethod
    def validate_password(cls, v: str) -> str:
        if not any(c.isupper() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least 1 uppercase and 1 digit')
        return v

class Token(BaseModel):
    access_token: str
    token_type: str

# FIX #7: Pydantic sanitization — max_length and gt constraints
class SubscriptionCreate(BaseModel):
    name: str = Field(..., max_length=100, min_length=1)
    price: float = Field(..., gt=0, le=999999.99)
    billing_cycle: str = Field(..., pattern='^(monthly|annual|weekly)$')
    currency: str = Field(default="INR", max_length=3)
    category: Optional[str] = Field(default=None, max_length=50)
    payable_in_subly: Optional[bool] = Field(default=False)
    merchant_upi_vpa: Optional[str] = Field(default=None, max_length=255)

class SubscriptionOut(BaseModel):
    id: int
    user_id: Optional[int]
    name: str
    price: float
    billing_cycle: str
    category: Optional[str]
    currency: str
    is_zombie: bool
    zombie_confidence: float
    is_active: bool
    payable_in_subly: bool
    merchant_upi_vpa: Optional[str]
    killed_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True

class BudgetAlertCreate(BaseModel):
    limit_usd: float = Field(..., gt=0, le=999999.99)
    notify_pct: int = Field(default=90, ge=1, le=100)

class UsageEventCreate(BaseModel):
    duration_seconds: int = Field(..., gt=0, le=86400)
    source: str = Field(default="manual", max_length=30)


# ── Tracking & Detection Schemas ────────────────────────────────────────

class TrackingSessionIn(BaseModel):
    service_name: str = Field(..., max_length=100)
    process_name: Optional[str] = Field(None, max_length=200)
    window_title: Optional[str] = Field(None, max_length=500)
    start_time: int  # Unix ms
    end_time: Optional[int] = None
    duration_seconds: Optional[int] = None
    source: str = Field(default="desktop", pattern="^(desktop|mobile)$")


class TrackingSyncPayload(BaseModel):
    sessions: list[TrackingSessionIn] = Field(..., max_length=500)


class DetectedSubscriptionOut(BaseModel):
    id: int
    name: str
    source: str
    estimated_price: Optional[float]
    currency: str
    confidence: float
    confirmed: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ConfirmDetectedIn(BaseModel):
    price: float = Field(..., gt=0)
    billing_cycle: str = Field(default="monthly", pattern="^(monthly|annual|weekly)$")
    currency: str = Field(default="INR", max_length=3)

class PaymentCreate(BaseModel):
    subscription_id: Optional[int] = None
    mobile_subscription_id: Optional[int] = None

class PaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

class PaymentOut(BaseModel):
    id: int
    user_id: int
    subscription_id: Optional[int]
    mobile_subscription_id: Optional[int]
    razorpay_order_id: str
    razorpay_payment_id: Optional[str]
    amount: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
