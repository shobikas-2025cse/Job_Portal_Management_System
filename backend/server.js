require("dotenv").config({ path: require("node:path").join(__dirname, ".env"), quiet: true });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const { rateLimit } = require("express-rate-limit");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  }),
);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to HIRELE API",
  });
});

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    success: connected,
    message: connected ? "HIRELE backend is running!" : "Database unavailable",
    database: connected ? "Connected" : "Disconnected",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET?.trim()) {
    console.error("Server startup failed: JWT_SECRET is required.");
    process.exit(1);
  }

  try {
    await connectDB();
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }

  app.listen(PORT, (error) => {
    if (error) {
      console.error("HTTP server failed to start:", error.code);
      process.exit(1);
    }
    console.log(`HIRELE server running on port ${PORT}`);
  });
};

startServer();
