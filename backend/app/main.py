import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .routers import products, customers, orders
from .models import Product, Customer, Order
from .schemas import DashboardStats

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Inventory & Order Management API",
    description="Production-ready API for managing products, customers, and orders",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)


@app.get("/", tags=["Health"])
def root():
    return {"message": "Inventory & Order Management API", "status": "running", "version": "1.0.0"}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}


@app.get("/dashboard", response_model=DashboardStats, tags=["Dashboard"])
def dashboard():
    db = SessionLocal()
    try:
        return DashboardStats(
            total_products=db.query(Product).count(),
            total_customers=db.query(Customer).count(),
            total_orders=db.query(Order).count(),
            low_stock_products=db.query(Product).filter(Product.quantity <= 10).all(),
        )
    finally:
        db.close()
