from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.order import Order, OrderItem, OrderStatus
from app.models.cart import Cart, CartItem
from app.models.menu_item import MenuItem
from app.models.promo import PromoCode
from app.models.payment import Payment
from app.models.user import User, UserRole
from app.schemas.order import OrderCreate, OrderStatusUpdate, OrderResponse
from app.dependencies import get_current_user, get_admin_user

router = APIRouter(prefix="/orders", tags=["orders"])

@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    order_in: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        raise HTTPException(status_code=400, detail="Cart is empty")
        
    cart_items = db.query(CartItem).filter(CartItem.cart_id == cart.id).all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
        
    first_menu_item = db.query(MenuItem).filter(MenuItem.id == cart_items[0].menu_item_id).first()
    restaurant_id = first_menu_item.restaurant_id
    
    subtotal = sum(item.quantity * item.unit_price for item in cart_items)
    discount_amount = 0.0
    
    if order_in.promo_code:
        promo = db.query(PromoCode).filter(PromoCode.code == order_in.promo_code, PromoCode.is_active == True).first()
        if promo and (not promo.max_uses or promo.used_count < promo.max_uses):
            discount_amount = subtotal * (promo.discount_percent / 100.0)
            promo.used_count += 1
        else:
            raise HTTPException(status_code=400, detail="Invalid or expired promo code")
            
    total_amount = subtotal - discount_amount
    total_amount += 40.0 # Delivery fee
    
    new_order = Order(
        user_id=current_user.id,
        restaurant_id=restaurant_id,
        total_amount=total_amount,
        delivery_address=order_in.delivery_address,
        promo_code=order_in.promo_code,
        discount_amount=discount_amount,
        status=OrderStatus.placed
    )
    db.add(new_order)
    db.flush()
    
    for item in cart_items:
        menu_item = db.query(MenuItem).filter(MenuItem.id == item.menu_item_id).first()
        order_item = OrderItem(
            order_id=new_order.id,
            menu_item_id=item.menu_item_id,
            quantity=item.quantity,
            unit_price=item.unit_price,
            item_name=menu_item.name
        )
        db.add(order_item)
        
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()
    db.refresh(new_order)
    
    new_order.items = db.query(OrderItem).filter(OrderItem.order_id == new_order.id).all()
    return new_order

@router.get("")
def get_orders(
    status_filter: Optional[OrderStatus] = Query(None, alias="status"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Order)
    if current_user.role != UserRole.admin:
        query = query.filter(Order.user_id == current_user.id)
        
    if status_filter:
        query = query.filter(Order.status == status_filter)
        
    skip = (page - 1) * limit
    orders = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
    
    for order in orders:
        order.items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
        
    return orders

@router.get("/{id}")
def get_order(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if current_user.role != UserRole.admin and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not permitted")
        
    order.items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
    payment = db.query(Payment).filter(Payment.order_id == order.id).first()
    
    res = OrderResponse.model_validate(order).model_dump()
    res["payment"] = payment
    return res

@router.patch("/{id}/status")
def update_order_status(
    id: int,
    status_in: OrderStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    order.status = status_in.status
    db.commit()
    db.refresh(order)
    order.items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
    return order

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_order(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if current_user.role != UserRole.admin and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not permitted")
        
    if order.status != OrderStatus.placed:
        raise HTTPException(status_code=400, detail="Only placed orders can be cancelled")
        
    order.status = OrderStatus.cancelled
    db.commit()
    return None
