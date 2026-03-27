import stripe
from fastapi import APIRouter, Depends, HTTPException, Request, Header, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.config import settings
from app.models.order import Order
from app.models.payment import Payment, PaymentStatus
from app.schemas.payment import PaymentCreate
from app.dependencies import get_current_user

stripe.api_key = settings.stripe_secret_key
router = APIRouter(prefix="/payments", tags=["payments"])

@router.post("/create-session")
async def create_checkout_session(
    body: PaymentCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(
        Order.id == body.order_id,
        Order.user_id == current_user.id
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    line_items = []
    for item in order.items:
        line_items.append({
            "price_data": {
                "currency": "inr",
                "product_data": {"name": item.item_name},
                "unit_amount": int(item.unit_price * 100),
            },
            "quantity": item.quantity,
        })
        
    line_items.append({
        "price_data": {
            "currency": "inr",
            "product_data": {"name": "Delivery Fee"},
            "unit_amount": 40 * 100,
        },
        "quantity": 1,
    })

    discounts = []
    if order.discount_amount > 0:
        try:
            coupon = stripe.Coupon.create(
                amount_off=int(order.discount_amount * 100),
                currency="inr",
                duration="once",
                name=f"Promo: {order.promo_code}" if order.promo_code else "Discount"
            )
            discounts = [{"coupon": coupon.id}]
        except Exception as e:
            # Fallback if stripe coupon creation fails or keys are limited
            pass

    session = stripe.checkout.Session.create(
        payment_method_types=["card"],
        line_items=line_items,
        discounts=discounts if discounts else None,
        mode="payment",
        success_url=f"{settings.frontend_url}/order-success?session_id={{CHECKOUT_SESSION_ID}}&order_id={order.id}",
        cancel_url=f"{settings.frontend_url}/checkout",
        metadata={"order_id": str(order.id), "user_id": str(current_user.id)},
    )
    
    payment = db.query(Payment).filter(Payment.order_id == order.id).first()
    if not payment:
        payment = Payment(
            order_id=order.id,
            stripe_session_id=session.id,
            amount=order.total_amount,
            currency="inr",
            status=PaymentStatus.pending
        )
        db.add(payment)
    else:
        payment.stripe_session_id = session.id
        payment.status = PaymentStatus.pending
    db.commit()
    
    return {"checkout_url": session.url, "session_id": session.id}

@router.post("/webhook", include_in_schema=False)
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.stripe_webhook_secret
        )
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    if event["type"] == "checkout.session.completed":
        session_data = event["data"]["object"]
        session_id = session_data["id"]
        
        payment = db.query(Payment).filter(
            Payment.stripe_session_id == session_id
        ).first()
        if payment:
            payment.status = PaymentStatus.paid
            payment.stripe_payment_intent_id = session_data.get("payment_intent")
            order = db.query(Order).filter(Order.id == payment.order_id).first()
            if order:
                order.status = "preparing"
            db.commit()
    
    return {"status": "ok"}
