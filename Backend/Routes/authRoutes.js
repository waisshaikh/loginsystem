const express = require("express");
const router = express.Router();

const {
  register,
  verifyEmail,
  login,
  logout,
  resendVerification,
  getMe,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

/**
 * Auth Routes
 * Base path: /api/auth  (mounted in server.js)
 *
 * Public routes (no auth required):
 *   POST   /api/auth/register              → Create new account
 *   GET    /api/auth/verify-email?token=…  → Confirm email address
 *   POST   /api/auth/login                 → Log in and receive cookie
 *   POST   /api/auth/resend-verification   → Get a fresh verification link
 *
 * Protected routes (valid auth cookie required):
 *   POST   /api/auth/logout                → Clear auth cookie
 *   GET    /api/auth/me                    → Get current user profile
 */

// ── Public ───────────────────────────────────────────────
router.post("/register", register);
router.get("/verify-email", verifyEmail);
router.post("/login", login);
router.post("/resend-verification", resendVerification);

// ── Protected ────────────────────────────────────────────
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);

module.exports = router;
