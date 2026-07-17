// src/config/api.js
export const DEFAULT_API_BASE_URL = "http://localhost:5000";

export const resolveApiBaseUrl = (environmentUrl) =>
  environmentUrl || DEFAULT_API_BASE_URL;

const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL);
export default API_BASE_URL;
