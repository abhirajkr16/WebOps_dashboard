const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const app = express();

// Security middleware
app.use(helmet());

// Cross-origin configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:4200",
  }),
);

// Request parsing and logging
app.use(express.json({ limit: "10kb" }));
app.use(morgan("dev"));

// Health-check endpoint
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WebOps API is running",
    timestamp: new Date().toISOString(),
  });
});

module.exports = app;
