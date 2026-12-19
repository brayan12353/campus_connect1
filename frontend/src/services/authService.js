import api from "./api";

export const loginRequest = async (credentials) =>
  (await api.post("/api/v1/auth/login", credentials)).data;

export const registerRequest = async (details) =>
  (await api.post("/api/v1/auth/register", details)).data;

export const getMeRequest = async () =>
  (await api.get("/api/v1/auth/me")).data;

export const logoutRequest = async () =>
  (await api.post("/api/v1/auth/logout")).data;
