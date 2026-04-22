const User = require("../models/User");
const { verifyAuthToken } = require("../services/tokenService");

/**
 * protect — Route middleware that verifies the JWT auth cookie.
 *
 * Usage: router.get("/profile", protect, profileController)
 *
 * On success  → attaches `req.user` (without password) and calls next()
 * On failure  → returns 401 Unauthorized
 */
const protect = async (req, res, next) => {
  try {
    // 1. Read the token from the httpOnly cookie
    const token = req.cookies?.authToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated. Please log in.",
      });
    }

    // 2. Verify the token (throws if expired or tampered)
    const decoded = verifyAuthToken(token);

    // 3. Look up the user in the database to confirm they still exist
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    // 4. Attach the user object to the request for downstream use
    req.user = user;
    next();
  } catch (error) {
    // Handles jwt.verify() errors: TokenExpiredError, JsonWebTokenError
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session. Please log in again.",
    });
  }
};

module.exports = { protect };
