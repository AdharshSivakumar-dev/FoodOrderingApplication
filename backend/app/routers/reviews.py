from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy.sql import func

from app.database import get_db
from app.models.review import Review
from app.models.restaurant import Restaurant
from app.models.order import Order, OrderStatus
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewResponse
from app.dependencies import get_current_user

router = APIRouter(tags=["reviews"])

@router.post("/restaurants/{id}/reviews", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(
    id: int,
    review_in: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    restaurant = db.query(Restaurant).filter(Restaurant.id == id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
        
    has_ordered = db.query(Order).filter(
        Order.user_id == current_user.id,
        Order.restaurant_id == id,
        Order.status == OrderStatus.delivered
    ).first()
    
    if not has_ordered:
        raise HTTPException(status_code=403, detail="You can only review restaurants you've ordered from (and received)")
        
    existing_review = db.query(Review).filter(
        Review.user_id == current_user.id,
        Review.restaurant_id == id
    ).first()
    
    if existing_review:
        raise HTTPException(status_code=400, detail="You have already reviewed this restaurant")
        
    new_review = Review(
        user_id=current_user.id,
        restaurant_id=id,
        rating=review_in.rating,
        comment=review_in.comment
    )
    db.add(new_review)
    db.commit()
    
    avg_rating = db.query(func.avg(Review.rating)).filter(Review.restaurant_id == id).scalar()
    review_count = db.query(func.count(Review.id)).filter(Review.restaurant_id == id).scalar()
    
    restaurant.rating = float(avg_rating or 0)
    restaurant.review_count = review_count or 0
    db.commit()
    
    db.refresh(new_review)
    return new_review

@router.get("/restaurants/{id}/reviews", response_model=List[ReviewResponse])
def get_reviews(
    id: int,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    skip = (page - 1) * limit
    reviews = db.query(Review).filter(Review.restaurant_id == id).order_by(Review.created_at.desc()).offset(skip).limit(limit).all()
    return reviews
