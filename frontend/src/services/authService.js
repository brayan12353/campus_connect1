import api from "./api";

export const loginRequest = async (credentials) =>
  (await api.post("/api/v1/auth/login", credentials)).data;

export const registerRequest = async (details) =>
  (await api.post("/api/v1/auth/register", details)).data;

export const getMeRequest = async () =>
  (await api.get("/api/v1/auth/me")).data;

export const logoutRequest = async () =>
  (await api.post("/api/v1/auth/logout")).data;

export const updateProfileRequest = async (details) =>
  (await api.patch("/api/v1/auth/me", details)).data;

export const acceptInvitationRequest = async (details) =>
  (await api.post("/api/v1/auth/accept-invitation", details)).data;

export const forgotPasswordRequest = async (email) =>
  (await api.post("/api/v1/auth/forgot-password", { email })).data;

export const resetPasswordRequest = async (details) =>
  (await api.post("/api/v1/auth/reset-password", details)).data;
