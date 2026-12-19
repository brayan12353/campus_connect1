import { createContext, useContext, useEffect, useState } from "react";
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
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
      const token = localStorage.getItem("campusconnect_token");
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

  const login = async (credentials) => {
    const response = await loginRequest(credentials);
    localStorage.setItem("campusconnect_token", response.data.token);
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
      localStorage.removeItem("campusconnect_user");
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, initializing, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
