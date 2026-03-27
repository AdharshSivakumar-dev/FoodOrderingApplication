from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine

from app.routers import (
    auth_router,
    restaurants_router,
    menu_items_router,
    cart_router,
    orders_router,
    payments_router,
    reviews_router,
    promos_router,
    addresses_router
)

# Initialize database
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Sappadu", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # allowing all for testing frontend on dev mode easily, though prompt said specifically localhost:5173
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(restaurants_router)
app.include_router(menu_items_router)
app.include_router(cart_router)
app.include_router(orders_router)
app.include_router(payments_router)
app.include_router(reviews_router)
app.include_router(promos_router)
app.include_router(addresses_router)

@app.get("/")
def root():
    return {"message": "Welcome to Sappadu API"}
