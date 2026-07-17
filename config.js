import mongoose from "mongoose";
import dotenv from "dotenv";

if (process.env.NODE_ENV !== "test") {
  dotenv.config();
}

const JWT_SECRET_MIN_LENGTH = 32;
const JWT_ALGORITHM = "HS256";
const JWT_EXPIRES_IN = "2h";
const DEFAULT_JWT_ISSUER = "pakuniinfo-api";
const DEFAULT_JWT_AUDIENCE = "pakuniinfo-admin";

const getJwtIdentityOptions = () => ({
  issuer: process.env.JWT_ISSUER?.trim() || DEFAULT_JWT_ISSUER,
  audience: process.env.JWT_AUDIENCE?.trim() || DEFAULT_JWT_AUDIENCE,
});

export const getJwtSigningOptions = () => ({
  ...getJwtIdentityOptions(),
  algorithm: JWT_ALGORITHM,
  expiresIn: JWT_EXPIRES_IN,
});

export const getJwtVerificationOptions = () => ({
  ...getJwtIdentityOptions(),
  algorithms: [JWT_ALGORITHM],
});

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
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected successfully!");
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
