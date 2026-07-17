import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET_MIN_LENGTH = 32;

export const validateEnvironment = () => {
  const requiredVariables = [
    "MONGO_URI",
    "JWT_SECRET",
    "ADMIN_EMAIL",
    "ADMIN_PASSWORD",
  ];

  if (process.env.NODE_ENV === "production") {
    requiredVariables.push("CORS_ORIGIN");
  }

  const missingVariables = requiredVariables.filter(
    (name) => !process.env[name] || process.env[name].trim() === ""
  );
  const validationErrors = [];

  if (missingVariables.length > 0) {
    validationErrors.push(
      `Missing required environment variables: ${missingVariables.join(", ")}.`
    );
  }

  if (
    process.env.JWT_SECRET &&
    process.env.JWT_SECRET.length < JWT_SECRET_MIN_LENGTH
  ) {
    validationErrors.push(
      `JWT_SECRET must be at least ${JWT_SECRET_MIN_LENGTH} characters long.`
    );
  }

  if (validationErrors.length > 0) {
    throw new Error(validationErrors.join("\n"));
  }
};

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully!");
  } catch (err) {
    console.error("Database connection failed:", err.message);
    // ❌ process.exit(1);  <-- REMOVE THIS
  }
};
