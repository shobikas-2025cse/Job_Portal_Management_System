if (require.main === module && process.env.NODE_ENV !== "production") {
  require("dotenv").config({ path: require("node:path").join(__dirname, ".env"), quiet: true });
}

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const { rateLimit } = require("express-rate-limit");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const app = express();
if (process.env.RENDER === "true") app.set("trust proxy", 1);

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL?.trim() || (process.env.NODE_ENV === "production" ? false : "http://localhost:5173"),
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
    skip: req => req.method === "GET" && req.path === "/api/health",
    message: { success: false, message: "Too many requests. Please try again later." },
    standardHeaders: "draft-8",
    legacyHeaders: false,
  }),
);
app.use("/api/auth", authRoutes);
app.use("/api/jobs", require("./routes/jobRoutes"));
app.use("/api/applications", require("./routes/applicationRoutes"));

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

app.use((req, res) => res.status(404).json({ success: false, message: "Endpoint not found." }));
app.use((error, req, res, next) => {
  if (res.headersSent) return res.destroy();
  const messages = {
    400: "Invalid request.",
    413: "Request too large.",
    415: "Unsupported request format.",
    500: "Unable to process the request. Please try again.",
  };
  const status = error instanceof URIError ? 400 :
    [400, 413, 415].includes(error.status) ? error.status : 500;
  res.status(status).json({ success: false, message: messages[status] });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET?.trim()) {
    console.error("Server startup failed: JWT_SECRET is required.");
    process.exit(1);
  }

  try {
    await connectDB();
    await require("./models/Application").Application.init();
  } catch (error) {
    console.error("Server startup failed:", mongoose.connection.readyState === 1
      ? "Could not initialize application indexes." : error.message);
    process.exit(1);
  }

  app.listen(PORT, "0.0.0.0", (error) => {
    if (error) {
      console.error("HTTP server failed to start:", error.code);
      process.exit(1);
    }
    console.log(`HIRELE server running on port ${PORT}`);
  });
};

if (require.main === module) startServer();
module.exports = app;
