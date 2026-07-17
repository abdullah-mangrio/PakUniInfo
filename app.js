import express from "express";
import cors from "cors";
import helmet from "helmet";
import universityRoutes from "./routes/universityRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { universityApiLimiter } from "./middleware/rateLimiters.js";

export const createApp = ({ enableRequestLogging = true } = {}) => {
  const app = express();

  // Render forwards requests through one trusted proxy hop.
  app.set("trust proxy", 1);

  // Defer CSP until the frontend's external resource requirements are defined.
  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );
  app.use(express.json());

  const configuredOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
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
      origin(origin, callback) {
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

  app.get("/api/health", (_req, res) => {
    res.status(200).send("OK");
  });

  app.get("/", (_req, res) => {
    res.send("PakUniInfo backend is running successfully!");
  });

  if (enableRequestLogging) {
    app.use((req, _res, next) => {
      console.log("INCOMING:", req.method, req.url);
      next();
    });
  }

  app.use("/api/admin", adminRoutes);
  app.use("/api/universities", universityApiLimiter, universityRoutes);

  return app;
};

