import axios from "axios";

// ============================================================================
// DUAL-WAY (DOUBLE-WAY) API CONFIGURATION
// Seamlessly handles both Local Development and Deployed Production URLs
// ============================================================================

export const DEV_API_URL = "http://localhost:5000/api";
export const PROD_API_URL =
  import.meta.env.VITE_Backend_ENDPOINT || "https://neoec-backend.onrender.com/api";

/**
 * Returns current API base URL based on:
 * 1. Explicit localStorage user override ('local' | 'deployed')
 * 2. Auto-detection: localhost/127.0.0.1 -> DEV_API_URL, otherwise PROD_API_URL
 */
export const getActiveApiUrl = () => {
  const manualPreference = localStorage.getItem("neo_api_mode");
  if (manualPreference === "local") return DEV_API_URL;
  if (manualPreference === "deployed") return PROD_API_URL;

  // Auto-detection based on current browser host
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    const isLocalhost =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.startsWith("192.168.");
    return isLocalhost ? DEV_API_URL : PROD_API_URL;
  }
  return PROD_API_URL;
};

/**
 * Get the current mode name: 'auto' | 'local' | 'deployed'
 */
export const getApiMode = () => {
  return localStorage.getItem("neo_api_mode") || "auto";
};

/**
 * Switch API mode and refresh connection
 */
export const setApiMode = (mode) => {
  if (mode === "local" || mode === "deployed" || mode === "auto") {
    localStorage.setItem("neo_api_mode", mode);
    window.location.reload();
  }
};

const api = axios.create({
  baseURL: getActiveApiUrl(),
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Request interceptor: Attach JWT Bearer token from localStorage/session
api.interceptors.request.use(
  (config) => {
    try {
      const sessionStr = localStorage.getItem("session");
      if (sessionStr) {
        const sessionData = JSON.parse(sessionStr);
        const token = sessionData?.token || sessionData?.user?.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (e) {
      // Ignore JSON error
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Extract clean error messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorPayload = error.response?.data || {
      message: error.message || "Network request failed. Check server status.",
    };
    return Promise.reject(errorPayload);
  }
);

export default api;
