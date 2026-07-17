import { rateLimit } from "express-rate-limit";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const sharedOptions = {
  windowMs: FIFTEEN_MINUTES,
  standardHeaders: "draft-8",
  legacyHeaders: false,
};

export const adminLoginLimiter = rateLimit({
  ...sharedOptions,
  limit: 5,
  identifier: "admin-login",
  skipSuccessfulRequests: true,
  message: {
    message: "Too many failed login attempts. Please try again in 15 minutes.",
  },
});

export const universityApiLimiter = rateLimit({
  ...sharedOptions,
  limit: 100,
  identifier: "university-api",
  message: {
    message: "Too many university API requests. Please try again later.",
  },
});
