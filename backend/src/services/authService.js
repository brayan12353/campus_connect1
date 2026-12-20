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
  const normalizedEmail = String(email).trim().toLowerCase();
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

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error("An account with this email already exists");
    error.statusCode = 409;
    error.code = "DUPLICATE_EMAIL";
    throw error;
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role: "STUDENT",
    universityId,
    status: "ACTIVE",
  });

  return toSafeUser(user);
};

export const authenticateUser = async ({ email, password }) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (user.status === "INVITED") {
    const error = new Error(
      "Account setup is pending. Accept the invitation sent to your email."
    );
    error.statusCode = 403;
    throw error;
  }

  if (user.status === "SUSPENDED") {
    const error = new Error("Account is suspended");
    error.statusCode = 403;
    throw error;
  }

  const passwordMatches = await user.comparePassword(password);
  if (!passwordMatches) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (user.status !== "ACTIVE") {
    const message = "Account is suspended or inactive";
    const error = new Error(message);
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

export const updateUserProfile = async (actor, data) => {
  if (data.email) {
    const duplicate = await User.findOne({
      email: data.email,
      _id: { $ne: actor._id },
    });

    if (duplicate) {
      const error = new Error("An account with this email already exists");
      error.statusCode = 409;
      throw error;
    }
  }

  if (data.name !== undefined) actor.name = data.name;
  if (data.email !== undefined) actor.email = data.email;
  if (data.avatarUrl !== undefined) actor.avatarUrl = data.avatarUrl;
  if (data.password !== undefined) actor.password = data.password;

  await actor.save();
  return toSafeUser(actor);
};
