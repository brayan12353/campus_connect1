import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("campusconnect_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("campusconnect_token");
      localStorage.removeItem("campusconnect_user");
      if (window.location.pathname !== "/login") {
        window.dispatchEvent(new CustomEvent("campusconnect:unauthorized"));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
