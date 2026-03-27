from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import get_db
from app.models.promo import PromoCode
from app.models.user import User
from app.schemas.promo import PromoCodeCreate, PromoCodeResponse
from app.dependencies import get_admin_user

router = APIRouter(prefix="/promos", tags=["promos"])

@router.post("", response_model=PromoCodeResponse, status_code=status.HTTP_201_CREATED)
def create_promo(
    promo_in: PromoCodeCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    promo = db.query(PromoCode).filter(PromoCode.code == promo_in.code).first()
    if promo:
        raise HTTPException(status_code=400, detail="Promo code already exists")
        
    new_promo = PromoCode(**promo_in.model_dump())
    db.add(new_promo)
    db.commit()
    db.refresh(new_promo)
    return new_promo

@router.get("", response_model=List[PromoCodeResponse])
def get_promos(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    return db.query(PromoCode).all()

@router.post("/validate")
def validate_promo(code: str, db: Session = Depends(get_db)):
    promo = db.query(PromoCode).filter(PromoCode.code == code).first()
    if not promo:
        raise HTTPException(status_code=404, detail="Promo code not found")
        
    if not promo.is_active:
        raise HTTPException(status_code=400, detail="Promo code is inactive")
        
    if promo.expires_at and promo.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Promo code has expired")
        
    if promo.max_uses and promo.used_count >= promo.max_uses:
        raise HTTPException(status_code=400, detail="Promo code usage limit reached")
        
    return {"discount_percent": promo.discount_percent}
