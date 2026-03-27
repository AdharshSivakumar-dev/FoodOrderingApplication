from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.menu_item import MenuItem
from app.models.restaurant import Restaurant
from app.models.user import User
from app.schemas.menu_item import MenuItemCreate, MenuItemUpdate, MenuItemResponse
from app.dependencies import get_admin_user

router = APIRouter(tags=["menu_items"])

@router.post("/menu-items", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
def create_menu_item(
    item_in: MenuItemCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    restaurant = db.query(Restaurant).filter(Restaurant.id == item_in.restaurant_id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
        
    new_item = MenuItem(**item_in.model_dump())
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item

@router.get("/restaurants/{id}/menu", response_model=List[MenuItemResponse])
def get_restaurant_menu(id: int, db: Session = Depends(get_db)):
    items = db.query(MenuItem).filter(
        MenuItem.restaurant_id == id,
        MenuItem.is_available == True
    ).all()
    # Grouping can be done on the frontend as standard, returning flat list.
    return items

@router.patch("/menu-items/{id}", response_model=MenuItemResponse)
def update_menu_item(
    id: int,
    item_in: MenuItemUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    item = db.query(MenuItem).filter(MenuItem.id == id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
        
    update_data = item_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
        
    db.commit()
    db.refresh(item)
    return item

@router.delete("/menu-items/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_menu_item(id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    item = db.query(MenuItem).filter(MenuItem.id == id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
        
    item.is_available = False
    db.commit()
    return None
