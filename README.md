# Password Reset Flow (MERN Stack)

Full-stack authentication and password reset application built with **React (Vite + Tailwind CSS)**, **Node.js**, **Express**, **MongoDB**, **JWT**, **Resend**, and **Nodemailer**.

## Live Deployment
- **Frontend (Vercel):** https://client-orpin-beta-31.vercel.app
- **Backend API (Render):** https://password-reset-7oxk.onrender.com

## Features
- User registration & login with `bcryptjs` password hashing and JWT Bearer tokens
- **Forgot Password Flow (`POST /api/auth/forgot-password`):** Generates a cryptographically random 32-byte token, stores its `sha256` hash in MongoDB with a 15-minute expiry, and sends a reset link via Resend HTTPS API (in production) or Nodemailer SMTP / Ethereal fallback (locally)
- **Reset Link Verification (`GET /api/auth/reset-password/:token`):** Validates the hashed token and expiry before showing the password reset form
- **Reset Password Flow (`POST /api/auth/reset-password/:token`):** Verifies the hashed token and expiry window, updates the password (auto-hashed via Mongoose pre-save hook), and clears the token
- Responsive React UI with `/login`, `/register`, `/forgot-password`, and `/reset-password/:token` routes

## Project Structure
```text
password-reset/
├── client/   # React + Vite + Tailwind CSS + React Router
└── server/   # Express MVC + Mongoose + Nodemailer
```

## Local Setup

### 1. Backend (`server/`)
```bash
cd server
npm install
# Copy .env.example to .env and configure MONGO_URI, JWT_SECRET, CLIENT_URL, and EMAIL_* vars
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
# Copy .env.example to .env (VITE_API_URL=http://localhost:5000)
npm run dev
```
