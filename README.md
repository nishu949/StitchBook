# StitchBook – Tailor Order & Measurement Management System

StitchBook is a MERN stack application designed to help tailors manage customers, save garment measurements, create orders, assign work to staff, and track orders until delivery.

It eliminates the need for handwritten measurement records and manual order tracking. Customers can also scan a QR code on their order slip to check their order status without logging in.

## Live Demo

- **Frontend:** https://stitchbook-sigma.vercel.app
- **Backend:** https://stitchbook-hztf.onrender.com
- **GitHub Repository:**(https://github.com/nishu949/StitchBook.git)


## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Owner | owner@demo.com | Demo@123 |
| Staff | staff@demo.com | Demo@123 |

The owner can manage the application and create staff accounts. Staff members can access and update only their assigned orders.

## Features

### 1. Authentication and Role Management
- Secure login using JWT authentication.
- Password hashing using bcryptjs.
- Role-based access control for Owner and Staff.
- Owner can create staff accounts.
- Protected routes restrict access according to user roles.

### 2. Customer Management
- Add new customers.
- Search customers by name or phone number.
- Maintain customer information for future orders.

### 3. Measurement Management
- Save measurements for different garment types:
  - Blouse
  - Kurta
  - Shirt
- Every measurement save creates a new measurement record.
- Previous measurement records are preserved as history.

### 4. Order Management
- Select an existing customer.
- Select the garment type.
- Automatically populate the latest saved measurements.
- Set delivery date, price, and advance payment.
- Assign orders to staff members.
- Track orders through their respective stages.

### 5. Order Status Tracking

Orders follow these stages:

`Received → Cutting → Stitching → Ready → Delivered`

- Owner can view and manage all orders.
- Staff can view and update only their assigned orders.

### 6. PDF Order Slip and QR Code
- Generate a printable PDF order slip.
- Generate a QR code containing the public tracking URL.
- Customers can scan the QR code to view their order status.
- No customer login is required for public tracking.
- The tracking page displays limited information, such as order code, garment, stage, and dates.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| Styling | Tailwind CSS |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| PDF Generation | jsPDF |
| QR Code | qrcode |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## Project Structure

```text
StitchBook/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   └── ...
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd StitchBook
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
node server.js
```

Backend runs at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secret used to sign JWT tokens |
| CLIENT_URL | Allowed frontend origin for CORS |

### Frontend

| Variable | Description |
|---|---|
| VITE_API_URL | Backend base URL without `/api` |

**Security:** Never commit `.env` files, database credentials, or JWT secrets to GitHub. Commit `.env.example` with placeholder values instead.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | User login |
| POST | `/api/staff` | Create staff account |
| GET | `/api/customers` | Get/search customers |
| POST | `/api/customers` | Add customer |
| GET/POST | `/api/customers/:id/measurements` | Retrieve and save measurements |
| GET | `/api/orders` | Retrieve orders |
| POST | `/api/orders` | Create order |
| PATCH | `/api/orders/:id/stage` | Update order stage |
| GET | `/api/track/:token` | Public order tracking |

Access to protected endpoints is controlled through JWT authentication and role-based middleware. Public tracking is restricted to order status information.

## Security Considerations

- Passwords are hashed using bcryptjs.
- JWT authentication protects private API routes.
- Role-based middleware restricts owner and staff operations.
- Staff members can access only their assigned orders.
- Public tracking uses a random tracking token instead of exposing internal order IDs.
- Public tracking does not expose customer phone numbers, addresses, or payment information.
- Environment variables are used for sensitive configuration.

## Future Enhancements

- Delivery calendar with overdue order indicators.
- Fabric photo uploads.
- Payment history and pending balance reports.

## Assignment Information

**Organization:** YSM Infosolution  
**Assignment:** StitchBook – Round 3  
**Project Type:** Individual MERN Stack Application  
**Timeline:** 2 Days

---

**StitchBook – Measurements organized. Orders simplified. Deliveries tracked.**