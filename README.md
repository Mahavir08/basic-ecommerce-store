# UniBlox E-Commerce Store

Full-stack e-commerce application with glassmorphism UI design, Stripe checkout, and discount system.

## Features

- **Product Catalog** - Browse products with glassmorphism card design
- **Shopping Cart** - Add/remove items, update quantities
- **Stripe Checkout** - Secure payment processing (test mode)
- **Discount System** - Every 5th order earns a 10% discount code
- **User Authentication** - JWT-based auth with user/admin roles
- **Admin Dashboard** - View orders, users, revenue stats, discount codes

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Backend**: Express 5, TypeScript, JWT, Stripe API
- **Data**: In-memory store (no database required)

## Project Structure

```
├── client/               # Next.js frontend
│   ├── src/
│   │   ├── app/         # Pages (App Router)
│   │   ├── components/  # React components
│   │   ├── lib/         # API client, auth context
│   │   └── styles/      # Glassmorphism CSS
│   └── .env.example
│
├── server/               # Express backend
│   ├── src/
│   │   ├── routes/      # API endpoints
│   │   ├── middleware/  # JWT auth
│   │   ├── services/    # Stripe, discount logic
│   │   ├── store/       # In-memory data store
│   │   └── types/       # TypeScript interfaces
│   └── .env.example
│
└── README.md
```

## Quick Start

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

**Server** (`server/.env`):
```env
PORT=4000
JWT_SECRET=your-secret-key
ADMIN_SECRET=your-admin-secret
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
CLIENT_URL=http://localhost:3000
```

**Client** (`client/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 3. Start Development

```bash
# Terminal 1 - Start server
cd server
npm run dev

# Terminal 2 - Start client
cd client
npm run dev
```

Open http://localhost:3000

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user (add `adminSecret` for admin role) |
| POST | `/api/auth/login` | Login and get JWT token |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List all products |
| GET | `/api/products/:id` | Get product details |

### Cart (Auth required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get cart contents |
| POST | `/api/cart` | Add item to cart |
| PUT | `/api/cart/:productId` | Update item quantity |
| DELETE | `/api/cart/:productId` | Remove item |
| DELETE | `/api/cart` | Clear cart |

### Checkout (Auth required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/checkout` | Create Stripe checkout session |
| POST | `/api/checkout/complete` | Complete order after payment |
| GET | `/api/checkout/orders` | Get order history |

### Discount (Auth required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/discount/validate` | Validate discount code |
| GET | `/api/discount/my-codes` | Get user's discount codes |

### Admin (Admin role required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Get overview statistics |
| GET | `/api/admin/orders` | List all orders |
| GET | `/api/admin/users` | List users with stats |
| GET | `/api/admin/discounts` | List all discount codes |

## Discount Logic

- Global order counter tracks all completed orders
- Every 5th order generates a 10% discount code for that user
- Codes are single-use and tied to specific user
- Users can view their codes on "My Coupons" page
- Codes validated at checkout before applying discount

## Stripe Test Cards

| Card Number | Result |
|-------------|--------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0002 | Declined |

Use any future date for expiry and any 3-digit CVC.

## Admin Registration

To register as admin, include `adminSecret` in registration request:
```json
{
  "email": "admin@example.com",
  "password": "password123",
  "adminSecret": "your-admin-secret"
}
```

The secret must match `ADMIN_SECRET` env var on server.
