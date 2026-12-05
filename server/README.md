# User Authentication & Authorization API (JWT Bearer Token)

A RESTful backend API built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, **bcryptjs**, and **JSON Web Tokens (JWT)** following the **MVC** architectural pattern.

## Features

- User registration with automatic `bcryptjs` password hashing (`pre('save')` hook)
- User login with credential verification and signed JWT Bearer token generation
- Protected route middleware (`protect`) that verifies `Authorization: Bearer <token>` headers and attaches the sanitized user (`-password`) to `req.user`
- Input validation and structured JSON error handling

## Project Structure (MVC)

```text
auth-backend/
├── config/
│   └── db.js                 # MongoDB connection using Mongoose
├── controllers/
│   └── authController.js     # registerUser, loginUser, getMe
├── middleware/
│   └── authMiddleware.js     # protect (JWT Bearer verification)
├── models/
│   └── User.js               # User Schema + pre-save bcrypt hashing
├── routes/
│   └── authRoutes.js         # /api/auth/register, /login, /me
├── .env.example              # Environment variable template
├── .gitignore
├── package.json
├── postman_collection.json   # Importable Postman Collection v2.1
├── server.js                 # Express app setup & entry point
└── test-auth.js              # End-to-end verification script
```

## Setup & Local Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file (see `.env.example`):
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. (Optional) Run the end-to-end test script while the server is running:
   ```bash
   npm test
   ```

---

## API Documentation

**Base URL:** `http://localhost:5000` (or your deployed Render URL)

### 1. Health Check
- **Endpoint:** `GET /`
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Auth API is Running"
  }
  ```

### 2. Register a New User
- **Endpoint:** `POST /api/auth/register`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "name": "Amar Patil",
    "email": "amar@example.com",
    "password": "password123"
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "User Registered Successfully",
    "token": "<jwt_token>",
    "user": {
      "id": "674d1a2b3c4d5e6f7a8b9c0d",
      "name": "Amar Patil",
      "email": "amar@example.com",
      "role": "user"
    }
  }
  ```
- **Error Response (`400 Bad Request`):**
  ```json
  {
    "success": false,
    "message": "Please provide name, email, and password"
  }
  ```

### 3. Login User
- **Endpoint:** `POST /api/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "amar@example.com",
    "password": "password123"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "token": "<jwt_token>",
    "user": {
      "id": "674d1a2b3c4d5e6f7a8b9c0d",
      "name": "Amar Patil",
      "email": "amar@example.com",
      "role": "user"
    }
  }
  ```
- **Error Response (`401 Unauthorized`):**
  ```json
  {
    "success": false,
    "message": "Invalid email or password"
  }
  ```

### 4. Get Current User Profile (Protected)
- **Endpoint:** `GET /api/auth/me`
- **Access:** Private (Requires Bearer Token)
- **Headers:**
  ```text
  Authorization: Bearer <jwt_token>
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "user": {
      "_id": "674d1a2b3c4d5e6f7a8b9c0d",
      "name": "Amar Patil",
      "email": "amar@example.com",
      "role": "user",
      "createdAt": "2026-12-03T11:26:53.229Z"
    }
  }
  ```
- **Error Response (`401 Unauthorized`):**
  ```json
  {
    "success": false,
    "message": "Not authorized, no token Provided"
  }
  ```
