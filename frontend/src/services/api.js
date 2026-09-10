import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  headers: { "Content-Type": "application/json" },
});

// Attach auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("repodoctor-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const path = window.location.pathname;
      if (!path.startsWith("/login") && !path.startsWith("/register")) {
        localStorage.removeItem("repodoctor-token");
        // Soft redirect - let the React layer handle it
        if (!window.__repodoctor_logout_fired) {
          window.__repodoctor_logout_fired = true;
          setTimeout(() => {
            window.location.href = "/login";
          }, 100);
        }
      }
    }
    return Promise.reject(err);
  }
);

export function apiError(err) {
  if (err.response?.data?.detail) {
    if (typeof err.response.data.detail === "string") return err.response.data.detail;
    if (Array.isArray(err.response.data.detail)) {
      return err.response.data.detail
        .map((d) => d.msg || JSON.stringify(d))
        .join("; ");
    }
    return JSON.stringify(err.response.data.detail);
  }
  if (err.request) {
    if (!import.meta.env.VITE_API_URL && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
      return "Backend URL not configured! Set VITE_API_URL in Vercel settings to your backend URL (e.g. https://your-backend.onrender.com).";
    }
    return "Network error - is the backend running?";
  }
  return err.message || "An unexpected error occurred.";
}
