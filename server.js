// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import { connectDB, validateEnvironment } from "./config.js";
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

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server is running on port ${port}`);
  });
};

startServer();
