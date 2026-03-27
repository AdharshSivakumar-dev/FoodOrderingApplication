from pydantic import BaseModel, ConfigDict
from typing import Optional

class AddressBase(BaseModel):
    label: Optional[str] = None
    street: str
    city: str
    state: str
    zip_code: str
    is_default: bool = False

class AddressCreate(AddressBase):
    pass

class AddressUpdate(BaseModel):
    label: Optional[str] = None
    street: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    is_default: Optional[bool] = None

class AddressResponse(AddressBase):
    id: int
    user_id: int
    
    model_config = ConfigDict(from_attributes=True)
