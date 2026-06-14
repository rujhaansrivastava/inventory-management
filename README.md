# InvenTrack — Inventory & Order Management System

A production-ready full-stack application for managing products, customers, and orders with real-time inventory tracking.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Python 3.11 + FastAPI |
| Database | PostgreSQL 15 |
| Containerization | Docker + Docker Compose |

---

## Features

- **Product Management** — Add, view, update, delete products with unique SKU validation
- **Customer Management** — Add, view, delete customers with unique email validation
- **Order Management** — Create orders with automatic stock deduction and total calculation
- **Inventory Validation** — Orders blocked when stock is insufficient
- **Order Cancellation** — Stock automatically restored when an order is cancelled
- **Dashboard** — Live stats: total products, customers, orders, and low-stock alerts

---

## Running Locally with Docker

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd inventory-management
```

### 2. Set up environment variables
```bash
cp .env.example .env
# Edit .env with your preferred credentials
```

### 3. Start all services
```bash
docker-compose up --build
```

### 4. Access the application
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs

---

## Running Without Docker (Development)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variable
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db

uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install

# Set environment variable
echo "VITE_API_URL=http://localhost:8000" > .env

npm run dev
```

---

## API Endpoints

### Products
| Method | Endpoint | Description |
|---|---|---|
| POST | /products | Create a product |
| GET | /products | List all products |
| GET | /products/{id} | Get product by ID |
| PUT | /products/{id} | Update product |
| DELETE | /products/{id} | Delete product |

### Customers
| Method | Endpoint | Description |
|---|---|---|
| POST | /customers | Create a customer |
| GET | /customers | List all customers |
| GET | /customers/{id} | Get customer by ID |
| DELETE | /customers/{id} | Delete customer |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| POST | /orders | Create an order |
| GET | /orders | List all orders |
| GET | /orders/{id} | Get order by ID |
| DELETE | /orders/{id} | Cancel an order |

### Other
| Method | Endpoint | Description |
|---|---|---|
| GET | /dashboard | Dashboard statistics |
| GET | /health | Health check |
| GET | /docs | Swagger UI |

---

## Business Rules Implemented

- Product SKU must be unique across all products
- Customer email must be unique across all customers
- Product quantity cannot go negative
- Orders are rejected if any item has insufficient stock
- Stock is automatically reduced when an order is placed
- Stock is automatically restored when an order is cancelled
- Order total is calculated automatically by the backend (price × quantity per item)
- All inputs are validated before processing with proper HTTP status codes

---

## Deployment

### Backend — Render

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo, select the `backend/` directory
4. Set build command: `pip install -r requirements.txt`
5. Set start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `DATABASE_URL` — from Render PostgreSQL instance
   - `ALLOWED_ORIGINS` — your Vercel frontend URL

### Database — Render PostgreSQL

1. Render → New → PostgreSQL (free tier)
2. Copy the Internal Database URL into backend's `DATABASE_URL`

### Frontend — Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo, set root directory to `frontend/`
3. Add environment variable:
   - `VITE_API_URL` — your Render backend URL
4. Deploy

---

## Docker Hub

To push the backend image to Docker Hub:

```bash
docker build -t yourdockerhubusername/inventory-backend:latest ./backend
docker push yourdockerhubusername/inventory-backend:latest
```

---

## Project Structure

```
inventory-management/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI app, CORS, routes, dashboard
│   │   ├── database.py      # SQLAlchemy engine & session
│   │   ├── models.py        # Product, Customer, Order, OrderItem
│   │   ├── schemas.py       # Pydantic request/response models
│   │   └── routers/
│   │       ├── products.py
│   │       ├── customers.py
│   │       └── orders.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── api/axios.js     # All API calls
│   │   ├── components/      # Sidebar, Modal, Toast
│   │   └── pages/           # Dashboard, Products, Customers, Orders
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── .env.example
└── .gitignore
```
