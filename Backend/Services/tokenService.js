const jwt = require("jsonwebtoken");

/**
 * Generates a short-lived JWT used only for email verification.
 * Contains the user's email so we can look them up when they click the link.
 *
 * @param {string} email - The user's email to embed in the token
 * @returns {string}     - Signed JWT string
 */
const generateEmailVerificationToken = (email) => {
  return jwt.sign(
    { email },                          // Payload
    process.env.JWT_EMAIL_SECRET,       // Secret (different from auth secret)
    { expiresIn: "10m" }                // Short expiry for security
  );
};

/**
 * Generates a long-lived JWT for authenticated sessions.
 * Stored in an httpOnly cookie on the client.
 *
 * @param {string} userId - MongoDB ObjectId of the user
 * @returns {string}      - Signed JWT string
 */
const generateAuthToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

/**
 * Verifies an email verification JWT.
 * Throws if token is invalid or expired.
 *
 * @param {string} token - JWT string from the verification link
 * @returns {object}     - Decoded payload containing `email`
 */
const verifyEmailToken = (token) => {
  return jwt.verify(token, process.env.JWT_EMAIL_SECRET);
};

/**
 * Verifies an auth JWT (used in the protect middleware).
 * Throws if token is invalid or expired.
 *
 * @param {string} token - JWT string from the cookie
 * @returns {object}     - Decoded payload containing `id`
 */
const verifyAuthToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = {
  generateEmailVerificationToken,
  generateAuthToken,
  verifyEmailToken,
  verifyAuthToken,
};
