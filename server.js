// server.js
import dotenv from "dotenv";
import {
  connectDB,
  disconnectDB,
  validateEnvironment,
} from "./config.js";
import { createApp } from "./app.js";

dotenv.config();

try {
  validateEnvironment();
} catch (error) {
  console.error(`Startup configuration error:\n${error.message}`);
  process.exit(1);
}

const app = createApp();
const port = process.env.PORT || 5000;
const shutdownTimeoutMs = 10_000;
let httpServer;
let isShuttingDown = false;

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
