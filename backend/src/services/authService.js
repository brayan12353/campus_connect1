import jwt from "jsonwebtoken";
import User from "../models/User.js";
import University from "../models/University.js";

export const toSafeUser = (user) => {
  if (!user) {
    return null;
  }

  const plainUser = typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete plainUser.password;

  return plainUser;
};

export const registerStudent = async ({ name, email, password, universityId }) => {
  const university = await University.findOne({
    _id: universityId,
    isActive: true,
  });

  if (!university) {
    const error = new Error("University not found or inactive");
    error.statusCode = 400;
    error.code = "INVALID_UNIVERSITY";
    throw error;
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error("An account with this email already exists");
    error.statusCode = 409;
    error.code = "DUPLICATE_EMAIL";
    throw error;
  }

  const user = await User.create({
    name,
    email,
    password,
    role: "STUDENT",
    universityId,
    status: "ACTIVE",
  });

  return toSafeUser(user);
};

export const authenticateUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const passwordMatches = await user.comparePassword(password);
  if (!passwordMatches) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (user.status !== "ACTIVE") {
    const error = new Error("Account is suspended or inactive");
    error.statusCode = 403;
    throw error;
  }

  if (!process.env.JWT_SECRET) {
    const error = new Error("Server authentication configuration error");
    error.statusCode = 500;
    throw error;
  }

  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role, universityId: user.universityId?.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );

  return { token, user: toSafeUser(user) };
};
