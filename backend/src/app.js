const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const notFound = require("./middleware/not-found.middleware");
const errorHandler = require("./middleware/error.middleware");
const pageRoutes = require("./routes/page.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const analyticsRoutes = require("./routes/analytics.routes");

const app = express();

// Apply security headers before processing incoming requests.
app.use(helmet());

// Allow requests from the configured frontend origin.
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:4200",
  }),
);

// Limit JSON payload size and log incoming HTTP requests.
app.use(express.json({ limit: "10kb" }));
app.use(morgan("dev"));

// Health check for verifying server availability.
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WebOps API is running",
    timestamp: new Date().toISOString(),
  });
});
app.use("/api/v1/pages", pageRoutes);

app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/analytics", analyticsRoutes);

// Register feature routes above these fallback middleware handlers.
// Unknown routes receive 404; forwarded errors reach the error handler.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
