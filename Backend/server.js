// ─────────────────────────────────────────────
//  Load environment variables FIRST
// ─────────────────────────────────────────────
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./Config/db");
const authRoutes = require("./Routes/authRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// ─────────────────────────────────────────────
//  Connect to MongoDB
// ─────────────────────────────────────────────
connectDB();

// ─────────────────────────────────────────────
//  Global Middleware
// ─────────────────────────────────────────────

// CORS — allow your frontend origin and include credentials (cookies)
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true, // Required to receive/send cookies cross-origin
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies (form submissions)
app.use(express.urlencoded({ extended: true }));

// Parse cookies from incoming requests (needed to read authToken)
app.use(cookieParser());

// ─────────────────────────────────────────────
//  Routes
// ─────────────────────────────────────────────
app.use("/api/auth", authRoutes);

// Health check endpoint — useful for uptime monitors and Docker
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────
//  404 Handler — catches undefined routes
// ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// ─────────────────────────────────────────────
//  Global Error Handler
// ─────────────────────────────────────────────
// Catches any errors passed via next(error) from controllers
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "An unexpected server error occurred.",
  });
});

// ─────────────────────────────────────────────
//  Start Server
// ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || "development"}`);
});
