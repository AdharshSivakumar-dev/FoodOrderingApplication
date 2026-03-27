from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

class CartItemBase(BaseModel):
    menu_item_id: int
    quantity: int

class CartItemCreate(CartItemBase):
    pass

class CartItemUpdate(BaseModel):
    quantity: int

class CartItemResponse(CartItemBase):
    id: int
    cart_id: int
    unit_price: float
    
    model_config = ConfigDict(from_attributes=True)

class CartResponse(BaseModel):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    items: List[CartItemResponse] = []
    
    model_config = ConfigDict(from_attributes=True)
