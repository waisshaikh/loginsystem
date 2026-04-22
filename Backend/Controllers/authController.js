const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { sendVerificationEmail } = require("../services/emailService");
const {
  generateEmailVerificationToken,
  generateAuthToken,
  verifyEmailToken,
} = require("../services/tokenService");

// ─────────────────────────────────────────────────────────
//  Helper: set auth cookie
// ─────────────────────────────────────────────────────────

/**
 * Attaches a signed JWT as an httpOnly cookie on the response.
 * httpOnly → JavaScript cannot read it (XSS protection)
 * secure   → Only sent over HTTPS in production
 * sameSite → Prevents it from being sent on cross-site requests (CSRF protection)
 */
const setAuthCookie = (res, token) => {
  res.cookie("authToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  });
};

// ─────────────────────────────────────────────────────────
//  POST /api/auth/register
// ─────────────────────────────────────────────────────────

/**
 * Registers a new user.
 *
 * Steps:
 *  1. Validate required fields
 *  2. Check that no user already has this email or username
 *  3. Hash the password with bcrypt
 *  4. Save the new user (isVerified: false)
 *  5. Generate a short-lived email verification token
 *  6. Send the verification email
 */
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // ── 1. Input validation ──────────────────────────────
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Username, email, and password are all required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    // ── 2. Duplicate check ───────────────────────────────
    // Check both fields in one query for efficiency
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }],
    });

    if (existingUser) {
      // Give a specific error so the user knows which field conflicts
      const conflictField =
        existingUser.email === email.toLowerCase() ? "email" : "username";
      return res.status(409).json({
        success: false,
        message: `An account with this ${conflictField} already exists.`,
      });
    }

    // ── 3. Hash the password ─────────────────────────────
    // saltRounds=12 is a good balance of security vs. performance
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // ── 4. Save the user ─────────────────────────────────
    const newUser = await User.create({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      isVerified: false, // Must verify email before logging in
    });

    // ── 5. Generate verification token ───────────────────
    const verificationToken = generateEmailVerificationToken(newUser.email);

    // ── 6. Send verification email ───────────────────────
    await sendVerificationEmail(newUser.email, newUser.username, verificationToken);

    return res.status(201).json({
      success: true,
      message: `Account created! A verification email has been sent to ${newUser.email}. Please check your inbox (and spam folder).`,
    });
  } catch (error) {
    console.error("Register error:", error);

    // Handle Mongoose duplicate key errors (race condition fallback)
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        success: false,
        message: `An account with this ${field} already exists.`,
      });
    }

    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred. Please try again.",
    });
  }
};

// ─────────────────────────────────────────────────────────
//  GET /api/auth/verify-email?token=...
// ─────────────────────────────────────────────────────────

/**
 * Verifies a user's email address using the token from their inbox link.
 *
 * Steps:
 *  1. Extract and validate the token from the query string
 *  2. Decode the JWT to get the email
 *  3. Find the user by email
 *  4. Mark the user as verified and save
 *  5. Return a success page (or redirect to frontend)
 */
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    // ── 1. Token presence check ──────────────────────────
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Verification token is missing.",
      });
    }

    // ── 2. Decode JWT ────────────────────────────────────
    // verifyEmailToken throws if the token is expired or invalid
    let decoded;
    try {
      decoded = verifyEmailToken(token);
    } catch (err) {
      const isExpired = err.name === "TokenExpiredError";
      return res.status(400).json({
        success: false,
        message: isExpired
          ? "This verification link has expired. Please request a new one."
          : "This verification link is invalid.",
      });
    }

    // ── 3. Find user by email ────────────────────────────
    const user = await User.findOne({ email: decoded.email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found for this verification link.",
      });
    }

    // ── 4. Check if already verified ────────────────────
    if (user.isVerified) {
      return res.status(200).send(successHtml("Already Verified", "Your email is already verified. You can log in!"));
    }

    // ── 5. Mark as verified ──────────────────────────────
    user.isVerified = true;
    await user.save();

    console.log(`✅ Email verified for user: ${user.email}`);

    // ── 6. Return success HTML page ──────────────────────
    // You can replace this with a redirect: res.redirect(`${process.env.FRONTEND_URL}/login?verified=true`)
    return res.status(200).send(
      successHtml("Email Verified!", "Your email has been verified successfully. You can now log in.")
    );
  } catch (error) {
    console.error("Verify email error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong during verification.",
    });
  }
};

// ─────────────────────────────────────────────────────────
//  POST /api/auth/login
// ─────────────────────────────────────────────────────────

/**
 * Authenticates a user and sets an httpOnly auth cookie.
 *
 * Steps:
 *  1. Validate required fields
 *  2. Find user by email (including the password field which is normally hidden)
 *  3. Compare submitted password with stored hash
 *  4. Check that the user has verified their email
 *  5. Generate a 7-day auth JWT
 *  6. Set it as an httpOnly cookie and return user info
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ── 1. Input validation ──────────────────────────────
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // ── 2. Find user (explicitly select password) ────────
    // The password field has `select: false` in the schema, so we must
    // explicitly ask for it here.
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    // Use a generic message to avoid leaking which field is wrong (security)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // ── 3. Compare password ──────────────────────────────
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // ── 4. Check email verification ──────────────────────
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in. Check your inbox for the verification link.",
      });
    }

    // ── 5. Generate auth token ───────────────────────────
    const authToken = generateAuthToken(user._id);

    // ── 6. Set httpOnly cookie & respond ─────────────────
    setAuthCookie(res, authToken);

    return res.status(200).json({
      success: true,
      message: "Logged in successfully.",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred. Please try again.",
    });
  }
};

// ─────────────────────────────────────────────────────────
//  POST /api/auth/logout
// ─────────────────────────────────────────────────────────

/**
 * Logs out the current user by clearing the auth cookie.
 * Simple and effective — no server-side state to manage.
 */
const logout = async (req, res) => {
  try {
    res.clearCookie("authToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred during logout.",
    });
  }
};

// ─────────────────────────────────────────────────────────
//  POST /api/auth/resend-verification
// ─────────────────────────────────────────────────────────

/**
 * Resends a verification email if the user hasn't verified yet.
 * Rate-limit this endpoint in production!
 */
const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    // Don't reveal whether an email exists (security)
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If that email is registered and unverified, a new link has been sent.",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "This email is already verified. You can log in.",
      });
    }

    // Generate a fresh token and send
    const verificationToken = generateEmailVerificationToken(user.email);
    await sendVerificationEmail(user.email, user.username, verificationToken);

    return res.status(200).json({
      success: true,
      message: "A new verification email has been sent. Please check your inbox.",
    });
  } catch (error) {
    console.error("Resend verification error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred. Please try again.",
    });
  }
};

// ─────────────────────────────────────────────────────────
//  GET /api/auth/me  (protected)
// ─────────────────────────────────────────────────────────

/**
 * Returns the currently authenticated user's profile.
 * Requires the `protect` middleware to run first.
 */
const getMe = async (req, res) => {
  try {
    // req.user is set by the protect middleware
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        isVerified: req.user.isVerified,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get me error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not retrieve user profile.",
    });
  }
};

// ─────────────────────────────────────────────────────────
//  HTML helper for email verification responses
// ─────────────────────────────────────────────────────────

const successHtml = (title, message) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #f0f4ff; }
    .card { background: #fff; border-radius: 12px; padding: 48px 40px; text-align: center; max-width: 440px; box-shadow: 0 4px 24px rgba(79,70,229,0.12); }
    .icon { font-size: 56px; margin-bottom: 16px; }
    h1 { color: #1a1a2e; font-size: 24px; margin-bottom: 12px; }
    p { color: #555; line-height: 1.6; margin-bottom: 28px; }
    a { display: inline-block; padding: 12px 28px; background: #4F46E5; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; }
    a:hover { background: #4338CA; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">✅</div>
    <h1>${title}</h1>
    <p>${message}</p>
    <a href="${process.env.FRONTEND_URL || "/"}/login">Go to Login</a>
  </div>
</body>
</html>
`;

module.exports = {
  register,
  verifyEmail,
  login,
  logout,
  resendVerification,
  getMe,
};
