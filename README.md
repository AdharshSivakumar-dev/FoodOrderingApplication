# Sappadu 🍔

Sappadu is a modern, full-stack food delivery application designed to seamlessly connect diners with their favorite restaurants. Built with a high-performance **FastAPI** backend and a dynamic, responsive **React + Vite** frontend, Sappadu delivers a premium user experience with robust state management, real-time cart tracking, and secure payment processing.

From dynamic restaurant filtering to an auto-refreshing visual order tracking timeline, Sappadu replicates the polished architecture of enterprise food delivery platforms, ensuring deep data consistency and reliability from the cart to the Stripe checkout pipeline.

---

## ✨ Key Features

- **Secure Authentication:** JWT-based login and registration with Role-Based Access Control (Admin / User).
- **Restaurant & Menu Browsing:** Dynamic filtering and categorization of restaurants and detailed menu layouts.
- **Advanced Cart Management:** Real-time quantity adjustments, cart persistence, and contextual checkout routing.
- **Secure Stripe Checkout:** Integrated payment gateway generating pristine, itemized invoices (including delivery fees and explicit discounts).
- **Promo Code Engine:** Native backend validation and dynamic ephemeral coupon generation at checkout.
- **Real-time Order Tracking:** Visual, auto-refreshing delivery timeline (Placed &rarr; Preparing &rarr; Out for Delivery &rarr; Delivered).
- **Admin Dashboard:** Centralized console for tracking revenue, managing active orders, and overseeing user statistics.
- **Accessibility & UI:** Deep crimson and navy high-contrast palette guaranteeing maximum readability and visual appeal.

---

## 🛠️ Technology Stack

### Backend
- **Framework:** FastAPI (Python)
- **Database ORM:** SQLAlchemy
- **Database:** SQLite
- **Validation:** Pydantic
- **Authentication:** OAuth2 with JWT (PassLib, python-jose)
- **Payments:** Stripe Python SDK

### Frontend
- **Framework:** React.js powered by Vite
- **Routing:** React Router DOM
- **State Management:** React Context API (AuthContext, CartContext)
- **Styling:** CSS Modules with Global Variables
- **HTTP Client:** Axios

---

## 📂 Project Structure

```text
📦 Sappadu
├── 📁 backend/                  # FastAPI Application
│   ├── 📁 app/
│   │   ├── 📁 models/           # SQLAlchemy Database Models
│   │   ├── 📁 schemas/          # Pydantic Validation Schemas
│   │   ├── 📁 routers/          # API Route Controllers (Auth, Orders, Payments, etc.)
│   │   ├── config.py            # Environment Variable Configurations
│   │   ├── database.py          # SQLite Connection & Session Generation
│   │   ├── dependencies.py      # Dependency Injection (e.g., get_current_user)
│   │   └── main.py              # Application Entrypoint & CORS
│   └── requirements.txt         # Python Dependencies
│
├── 📁 frontend/                 # React + Vite Application
│   ├── 📁 src/
│   │   ├── 📁 api/              # Axios service modules wrapper
│   │   ├── 📁 components/       # Reusable layout and UI elements (Cards, Navbars, Spinners)
│   │   ├── 📁 context/          # React Contexts (Auth, Cart, Toast)
│   │   ├── 📁 pages/            # Application Views (Checkout, Orders, AdminDashboard)
│   │   └── 📁 styles/           # Component-scoped CSS Modules & global.css
│   ├── index.html               # Main HTML Document
│   └── package.json             # Node Dependencies
│
├── .gitignore                   # Ignored files, node_modules, Python caches, and SQLite DBs
└── README.md                    # Project Documentation
```

---

## 🔌 Core API Endpoints

Below is a breakdown of the primary RESTful endpoints powering the Sappadu application:

### Authentication
- `POST /auth/register` &ndash; Register a new user.
- `POST /auth/login` &ndash; Authenticate and retrieve a JWT Bearer token.
- `GET /auth/me` &ndash; Retrieve current authenticated user profile.
- `GET /auth/users/count` &ndash; Retrieve total user count (Admin only).

### Restaurants & Menus
- `GET /restaurants` &ndash; Fetch a list of all active restaurants.
- `GET /restaurants/{id}` &ndash; Fetch restaurant details including full menu offerings.
- `GET /menu-items/restaurant/{id}` &ndash; Fetch available menu items for a specific restaurant.

### Cart Management
- `GET /cart` &ndash; Retrieve the current user's active cart.
- `POST /cart/items` &ndash; Add a menu item to the cart.
- `PUT /cart/items/{id}` &ndash; Update the quantity of a cart item.
- `DELETE /cart/items/{id}` &ndash; Remove an item from the cart.

### Checkout & Payments
- `POST /promos/validate` &ndash; Validate an applied promo code string and return the active discount percent.
- `POST /orders` &ndash; Create a pending order, apply discounts, and compute the final total.
- `POST /payments/create-session` &ndash; Generate a Stripe Checkout session ID and Stripe URL returning a detailed itemized checkout overlay.
- `POST /payments/webhook` &ndash; Stripe async webhook hook to finalize the pending order automatically to `preparing` status when payment succeeds.

### Order Tracking
- `GET /orders` &ndash; Retrieve all orders for the current user.
- `GET /orders/{id}` &ndash; Fetch secure order details including standard subtotal, applied promo tracking, and status context.
- `PATCH /orders/{id}/status` &ndash; Update the lifecycle status of an order (Admin only).

---

## ⚙️ Local Development Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd FoodDeliverySystem
```

### 2. Backend Setup
Set up the Python virtual environment and install the FastAPI dependencies:
```bash
cd backend
python -m venv venv

# Windows Execution
venv\Scripts\activate
# macOS/Linux Execution
source venv/bin/activate

pip install -r requirements.txt
```

**Environment Variables:** Create a `.env` file in the `backend/` directory:
```env
DATABASE_URL=sqlite:///./food_delivery.db
SECRET_KEY=your_super_secret_key_here
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
FRONTEND_URL=http://localhost:5173
```

**Start the Server:**
```bash
uvicorn app.main:app --reload --port 8000
```
*The API interactive documentation will be available at `http://localhost:8000/docs`.*

### 3. Frontend Setup
In a new terminal window, initialize the Vite React application:
```bash
cd frontend
npm install
```

**Environment Variables:** Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:8000
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

**Start the Client:**
```bash
npm run dev
```

### 4. Stripe Webhooks (Optional for local checkout testing)
If testing Stripe webhooks locally, use the Stripe CLI to pipe the events directly to your local FastAPI instance:
```bash
stripe listen --forward-to localhost:8000/payments/webhook
```

---

## 📝 License
This project is open-source and licensed under the [MIT License](LICENSE).
