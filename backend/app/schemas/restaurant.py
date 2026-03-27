from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class RestaurantBase(BaseModel):
    name: str
    description: Optional[str] = None
    cuisine_type: Optional[str] = None
    location: Optional[str] = None
    image_url: Optional[str] = None
    is_active: bool = True

class RestaurantCreate(RestaurantBase):
    pass

class RestaurantUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    cuisine_type: Optional[str] = None
    location: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None

class RestaurantResponse(RestaurantBase):
    id: int
    rating: float
    review_count: int
    created_at: datetime
    owner_id: Optional[int] = None
    
    model_config = ConfigDict(from_attributes=True)
