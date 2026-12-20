import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("campusconnect_token") ||
    sessionStorage.getItem("campusconnect_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const responseMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.response?.status === 0
        ? "Cannot reach the server. Check that the backend is running."
        : "The request could not be completed.");

    window.dispatchEvent(
      new CustomEvent("campusconnect:api-error", {
        detail: { message: responseMessage, status: error.response?.status },
      })
    );

    if (error.response?.status === 401) {
      localStorage.removeItem("campusconnect_token");
      sessionStorage.removeItem("campusconnect_token");
      localStorage.removeItem("campusconnect_user");
      if (window.location.pathname !== "/login") {
        window.dispatchEvent(new CustomEvent("campusconnect:unauthorized"));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
