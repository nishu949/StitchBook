# StitchBook
Order & measurement manager for tailors. Built with the MERN stack (MongoDB, Express, React, Node.js).

## Live Links
- **Backend API:** [https://stitchbook-hztf.onrender.com](https://stitchbook-hztf.onrender.com)
- **Frontend:** *(In progress - will be deployed to  on Day 2)*

## Demo Accounts
*( To be used once the frontend is live or for testing the API via Postman)*
| Role | Email | Password |
| :--- | :--- | :--- |
| Owner | `owner@demo.com` | `Demo@123` |
| Staff | `staff@demo.com` | `Demo@123` |

## Tech Stack
- **Backend:** Node.js, Express, Mongoose, JWT (jsonwebtoken), bcryptjs, nanoid
- **Database:** MongoDB Atlas
- **Frontend:** React (Vite), React Router, Axios, Tailwind CSS *(Coming Day 2)*
- **Advanced Feature:** jsPDF, qrcode *(Coming Day 2)*

## Setup (Local Development)
### 1. Backend
```bash
cd backend
npm install
# Create a .env file from the example and fill in your Atlas URI and JWT Secret
cp .env.example .env
# Seed the database with demo accounts and sample data
npm run seed
# Start the server
npm run dev
```
## Github 
GithHub repo Link :https://github.com/nishu949/StitchBook.git

## LIVE ON RENDER 
Live Link :https://stitchbook-hztf.onrender.com