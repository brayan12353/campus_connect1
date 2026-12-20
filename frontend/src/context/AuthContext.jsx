import { createContext, useContext, useEffect, useState } from "react";
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
  updateProfileRequest,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("campusconnect_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      const token =
        localStorage.getItem("campusconnect_token") ||
        sessionStorage.getItem("campusconnect_token");
      if (!token) {
        setInitializing(false);
        return;
      }

      try {
        const response = await getMeRequest();
        setUser(response.data);
        localStorage.setItem("campusconnect_user", JSON.stringify(response.data));
      } catch {
        localStorage.removeItem("campusconnect_token");
        sessionStorage.removeItem("campusconnect_token");
        localStorage.removeItem("campusconnect_user");
        setUser(null);
      } finally {
        setInitializing(false);
      }
    };

    initialize();

    const handleUnauthorized = () => {
      setUser(null);
      window.location.assign("/login");
    };
    window.addEventListener("campusconnect:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("campusconnect:unauthorized", handleUnauthorized);
  }, []);

  const login = async (credentials, remember = true) => {
    const response = await loginRequest(credentials);
    localStorage.removeItem("campusconnect_token");
    sessionStorage.removeItem("campusconnect_token");
    if (remember) {
      localStorage.setItem("campusconnect_token", response.data.token);
    } else {
      sessionStorage.setItem("campusconnect_token", response.data.token);
    }
    localStorage.setItem("campusconnect_user", JSON.stringify(response.data.user));
    setUser(response.data.user);
    return response.data.user;
  };

  const register = async (details) => {
    const response = await registerRequest(details);
    return response.data;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } finally {
      localStorage.removeItem("campusconnect_token");
      sessionStorage.removeItem("campusconnect_token");
      localStorage.removeItem("campusconnect_user");
      setUser(null);
    }
  };

  const updateProfile = async (details) => {
    const response = await updateProfileRequest(details);
    const refreshed = await getMeRequest();
    setUser(refreshed.data);
    localStorage.setItem("campusconnect_user", JSON.stringify(refreshed.data));
    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{ user, initializing, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
