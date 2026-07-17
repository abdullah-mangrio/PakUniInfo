// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import {
  connectDB,
  disconnectDB,
  validateEnvironment,
} from "./config.js";
import universityRoutes from "./routes/universityRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { universityApiLimiter } from "./middleware/rateLimiters.js";

dotenv.config();

try {
  validateEnvironment();
} catch (error) {
  console.error(`Startup configuration error:\n${error.message}`);
  process.exit(1);
}

const app = express();
const port = process.env.PORT || 5000;
const shutdownTimeoutMs = 10_000;
let httpServer;
let isShuttingDown = false;

// Render forwards requests through one trusted proxy hop.
app.set("trust proxy", 1);

// ---------- Middleware ----------
// Defer CSP until the frontend's external resource requirements are defined.
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);
app.use(express.json());

// CORS
const configuredOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const developmentOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];
const isProduction = process.env.NODE_ENV === "production";
const allowedOrigins =
  configuredOrigins.length > 0 || isProduction
    ? configuredOrigins
    : developmentOrigins;

if (isProduction && configuredOrigins.length === 0) {
  console.warn(
    "CORS_ORIGIN is not set in production. Browser cross-origin requests will be rejected."
  );
}

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);

      console.warn(`CORS rejected request from origin: ${origin}`);
      const error = new Error("Origin is not allowed by CORS");
      error.code = "CORS_ORIGIN_REJECTED";
      return callback(error);
    },
    credentials: true,
  })
);

app.use((error, _req, res, next) => {
  if (error.code === "CORS_ORIGIN_REJECTED") {
    return res.status(403).json({ message: error.message });
  }

  return next(error);
});

// ---------- Health FIRST ----------
app.get("/api/health", (req, res) => {
  res.status(200).send("OK");
});

app.get("/", (req, res) => {
  res.send("PakUniInfo backend is running successfully!");
});

// ---------- Debug ----------
app.use((req, res, next) => {
  console.log("INCOMING:", req.method, req.url);
  next();
});

// ---------- Routes ----------
app.use("/api/admin", adminRoutes);
app.use("/api/universities", universityApiLimiter, universityRoutes);

const closeHttpServer = () =>
  new Promise((resolve, reject) => {
    if (!httpServer) {
      resolve();
      return;
    }

    httpServer.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Starting graceful shutdown...`);

  const forceShutdownTimer = setTimeout(() => {
    console.error("Graceful shutdown timed out. Forcing process exit.");
    httpServer?.closeAllConnections();
    process.exit(1);
  }, shutdownTimeoutMs);
  forceShutdownTimer.unref();

  let shutdownFailed = false;

  try {
    await closeHttpServer();
    console.log("HTTP server closed.");
  } catch (error) {
    const errorType = error?.name || "UnknownError";
    console.error(`HTTP server close failed (${errorType}).`);
    shutdownFailed = true;
  }

  try {
    await disconnectDB();
    console.log("MongoDB connection closed.");
  } catch (error) {
    const errorType = error?.name || "UnknownError";
    console.error(`MongoDB close failed (${errorType}).`);
    shutdownFailed = true;
  }

  clearTimeout(forceShutdownTimer);

  if (shutdownFailed) {
    console.error("Shutdown completed with errors.");
    process.exit(1);
  }

  console.log("Graceful shutdown completed.");
  process.exit(0);
};

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));

// ---------- START SERVER AFTER DATABASE IS READY ----------
const startServer = async () => {
  console.log("Connecting to MongoDB...");

  try {
    await connectDB();
  } catch (error) {
    const errorType = error?.name || "UnknownError";
    console.error(
      `MongoDB connection failed (${errorType}). Server was not started.`
    );
    process.exit(1);
  }

  httpServer = app.listen(port, "0.0.0.0", () => {
    console.log(`Server is running on port ${port}`);
  });
};

startServer();
