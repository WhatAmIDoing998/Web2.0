# Meridian — User Authentication System

A complete register/login/protected-dashboard flow built with Node.js, Express,
MongoDB (Mongoose), and JWTs on the backend, and plain HTML/CSS/JS on the
frontend (no framework, no build step).

## Stack

- **Backend:** Node.js, Express, MongoDB via Mongoose, JWT auth, bcryptjs for
  password hashing
- **Frontend:** Static HTML/CSS/JS, served by Express itself so there's no
  separate dev server or CORS to configure

## Project structure

```
auth-system/
├── backend/
│   ├── config/db.js              MongoDB connection
│   ├── controllers/authController.js   register / login / getMe logic
│   ├── middleware/auth.js        verifies the JWT on protected routes
│   ├── middleware/errorHandler.js
│   ├── models/User.js            schema + password hashing
│   ├── routes/auth.js
│   ├── server.js                 app entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── index.html                sign in
    ├── register.html             create account
    ├── dashboard.html            protected page
    ├── css/style.css
    └── js/{login,register,dashboard}.js
```

## Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env`:
   | Variable | Description |
   |---|---|
   | `PORT` | Port the server listens on (default `5000`) |
   | `MONGO_URI` | Your MongoDB connection string (local or Atlas) |
   | `JWT_SECRET` | A long, random string used to sign tokens |
   | `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d`, `1h` |

3. **Run MongoDB**
   Use a local instance (`mongod`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster — either way, just point `MONGO_URI` at it.

4. **Start the server**
   ```bash
   npm run dev    # nodemon, auto-restarts on changes
   # or
   npm start
   ```

5. **Open the app**
   Visit `http://localhost:5000` — the backend serves the frontend directly,
   so there's nothing else to run.

## How it works

- **Register** (`POST /api/auth/register`) — hashes the password with
  bcrypt before saving, then returns a signed JWT.
- **Login** (`POST /api/auth/login`) — verifies the password against the
  stored hash and returns a fresh JWT.
- **Protected route** (`GET /api/auth/me`) — the `protect` middleware reads
  the `Authorization: Bearer <token>` header, verifies it, and loads the
  user; the dashboard calls this on load to confirm the session is still
  valid.
- The frontend stores the token in `localStorage` and attaches it to the
  `Authorization` header on every request that needs it. Visiting
  `dashboard.html` without a valid token bounces you back to the login page.

## API reference

| Method | Route | Auth | Body |
|---|---|---|---|
| POST | `/api/auth/register` | — | `{ name, email, password }` |
| POST | `/api/auth/login` | — | `{ email, password }` |
| GET | `/api/auth/me` | Bearer token | — |

All responses are JSON: `{ success: true, ... }` or `{ success: false, message }`.

## Notes on taking this to production

This covers the core flow solidly, but a few things are deliberately out of
scope for a boilerplate and worth adding before shipping it for real:

- **Token storage:** `localStorage` is simple but readable by any script on
  the page (XSS risk). An httpOnly cookie + a refresh-token rotation scheme
  is the more defensible pattern for a production app.
- **Rate limiting** on `/login` and `/register` to blunt brute-force and
  spam signups (e.g. `express-rate-limit`).
- **Email verification** and a **forgot-password** flow — neither exists
  yet; a new account is trusted immediately.
- **Helmet** (`helmet` npm package) for standard security headers.
