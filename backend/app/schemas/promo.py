from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class PromoCodeBase(BaseModel):
    code: str
    discount_percent: float
    max_uses: Optional[int] = None
    is_active: bool = True
    expires_at: Optional[datetime] = None

class PromoCodeCreate(PromoCodeBase):
    pass

class PromoCodeResponse(PromoCodeBase):
    id: int
    used_count: int
    
    model_config = ConfigDict(from_attributes=True)
