from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime
from app.models.payment import PaymentStatus

class PaymentCreate(BaseModel):
    order_id: int

class PaymentResponse(BaseModel):
    id: int
    order_id: int
    stripe_session_id: Optional[str] = None
    stripe_payment_intent_id: Optional[str] = None
    amount: float
    currency: str
    status: PaymentStatus
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)
