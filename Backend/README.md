# 🔐 JWT Authentication System

A production-ready authentication API built with **Node.js**, **Express**, **MongoDB**, and **JWT** — featuring email verification, httpOnly cookie sessions, and protected routes.

---

## 📁 Project Structure

```
auth-system/
├── server.js                  # App entry point
├── .env.example               # Copy to .env and fill in your values
├── package.json
├── config/
│   └── db.js                  # MongoDB connection
├── models/
│   └── User.js                # Mongoose user schema
├── controllers/
│   └── authController.js      # Business logic for all auth routes
├── routes/
│   └── authRoutes.js          # Express router
├── services/
│   ├── emailService.js        # Nodemailer email sending
│   └── tokenService.js        # JWT generation & verification
├── middleware/
│   └── authMiddleware.js      # protect() — guards routes behind login
└── postman_collection.json    # Import into Postman to test immediately
```

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and email credentials
```

### 3. Start the server
```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

---

## ⚙️ Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/auth_system` |
| `JWT_SECRET` | Secret for auth tokens | `a-long-random-string` |
| `JWT_EMAIL_SECRET` | Secret for verification tokens | `another-random-string` |
| `EMAIL_HOST` | SMTP host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port | `587` |
| `EMAIL_USER` | Sender email | `you@gmail.com` |
| `EMAIL_PASS` | App password | `your-app-password` |
| `EMAIL_FROM` | Display name + email | `"App <you@gmail.com>"` |
| `APP_URL` | Backend URL (for email links) | `http://localhost:3000` |
| `FRONTEND_URL` | Frontend URL (for CORS + redirects) | `http://localhost:5173` |

> **Gmail tip:** Use an [App Password](https://myaccount.google.com/apppasswords) — not your regular password. Requires 2FA to be enabled.

---

## 📡 API Endpoints

### Public

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create account + send verification email |
| `GET` | `/api/auth/verify-email?token=…` | Verify email from inbox link |
| `POST` | `/api/auth/login` | Log in and receive httpOnly cookie |
| `POST` | `/api/auth/resend-verification` | Resend verification email |
| `GET` | `/health` | Server health check |

### Protected (requires valid cookie)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/auth/me` | Get current user profile |
| `POST` | `/api/auth/logout` | Clear auth cookie |

---

## 🔒 Security Features

- **bcrypt (rounds=12)** for password hashing
- **httpOnly cookies** prevent XSS access to JWT
- **secure + sameSite flags** mitigate CSRF
- **Separate JWT secrets** for auth vs. email verification
- **Short-lived email tokens** (10 min expiry)
- **Generic error messages** to avoid leaking user info
- **`password: select: false`** ensures password never appears in query results

---

## 🛠️ Protecting Your Own Routes

```js
const { protect } = require("./middleware/authMiddleware");

// Apply protect to any route that requires login
router.get("/dashboard", protect, (req, res) => {
  // req.user is available here
  res.json({ message: `Hello, ${req.user.username}!` });
});
```

---

## 📬 Email Setup (Gmail)

1. Go to your Google Account → Security → 2-Step Verification → **App Passwords**
2. Create an app password for "Mail"
3. Use that 16-character password as `EMAIL_PASS` in your `.env`

For production, consider **[Resend](https://resend.com)** or **[SendGrid](https://sendgrid.com)** for higher deliverability.

---

## 🧪 Testing with Postman

1. Import `postman_collection.json` into Postman
2. The collection uses `{{BASE_URL}}` — set it to `http://localhost:3000` in your environment
3. Run requests in order: **Register → Verify Email → Login → Me → Logout**
