from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.restaurant import Restaurant
from app.models.user import User
from app.schemas.restaurant import RestaurantCreate, RestaurantUpdate, RestaurantResponse
from app.dependencies import get_current_user, get_admin_user

router = APIRouter(prefix="/restaurants", tags=["restaurants"])

@router.post("", response_model=RestaurantResponse, status_code=status.HTTP_201_CREATED)
def create_restaurant(
    restaurant_in: RestaurantCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    new_restaurant = Restaurant(**restaurant_in.model_dump(), owner_id=admin.id)
    db.add(new_restaurant)
    db.commit()
    db.refresh(new_restaurant)
    return new_restaurant

@router.get("", response_model=List[RestaurantResponse])
def get_restaurants(
    search: Optional[str] = None,
    cuisine: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(Restaurant).filter(Restaurant.is_active == True)
    if search:
        query = query.filter(or_(
            Restaurant.name.ilike(f"%{search}%"),
            Restaurant.cuisine_type.ilike(f"%{search}%")
        ))
    if cuisine:
        query = query.filter(Restaurant.cuisine_type.ilike(f"%{cuisine}%"))
        
    skip = (page - 1) * limit
    restaurants = query.offset(skip).limit(limit).all()
    return restaurants

@router.get("/{id}", response_model=RestaurantResponse)
def get_restaurant(id: int, db: Session = Depends(get_db)):
    restaurant = db.query(Restaurant).filter(Restaurant.id == id, Restaurant.is_active == True).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant

@router.patch("/{id}", response_model=RestaurantResponse)
def update_restaurant(
    id: int,
    restaurant_in: RestaurantUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    restaurant = db.query(Restaurant).filter(Restaurant.id == id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
        
    update_data = restaurant_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(restaurant, key, value)
        
    db.commit()
    db.refresh(restaurant)
    return restaurant

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_restaurant(id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    restaurant = db.query(Restaurant).filter(Restaurant.id == id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    # Soft delete
    restaurant.is_active = False
    db.commit()
    return None
