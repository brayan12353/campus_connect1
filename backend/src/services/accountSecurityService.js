import crypto from "crypto";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

export const generateSecureToken = () =>
  crypto.randomBytes(32).toString("hex");

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const createRandomPlaceholderPassword = async () =>
  bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);

export const hashUserPassword = async (password) =>
  bcrypt.hash(password, 12);

export const findUserByToken = async ({
  token,
  hashField,
  expiresField,
  stateField,
}) => {
  if (!token || typeof token !== "string") {
    return null;
  }

  const hash = hashToken(token);
  const user = await User.findOne({
    [hashField]: hash,
  }).select(`+password +${hashField}`);

  if (!user) return null;
  if (stateField && user.status === "SUSPENDED") return null;
  if (!user[expiresField] || user[expiresField] <= new Date()) return null;
  return user;
};
