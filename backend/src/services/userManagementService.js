import mongoose from "mongoose";
import crypto from "crypto";
import User from "../models/User.js";
import University from "../models/University.js";
import { sendInvitationEmail } from "./emailService.js";
import {
  createRandomPlaceholderPassword,
  generateSecureToken,
  hashToken,
} from "./accountSecurityService.js";

export const toSafeUser = (user) => {
  if (!user) {
    return null;
  }

  const plainUser =
    typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete plainUser.password;
  return plainUser;
};

const createUser = async (data) => {
  const normalizedEmail = String(data.email).trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error("An account with this email already exists");
    error.statusCode = 409;
    error.code = "DUPLICATE_EMAIL";
    throw error;
  }
  const user = await User.create({ ...data, email: normalizedEmail });
  return toSafeUser(user);
};

export const createUniversityAdmin = async (data) => {
  const normalizedEmail = String(data.email).trim().toLowerCase();
  if (!mongoose.isValidObjectId(data.universityId)) {
    const error = new Error("Invalid university ID");
    error.statusCode = 400;
    throw error;
  }

  const university = await University.findOne({
    _id: data.universityId,
    isActive: true,
  });

  if (!university) {
    const error = new Error("University not found or inactive");
    error.statusCode = 400;
    throw error;
  }

  const token = generateSecureToken();
  const placeholderPassword = await createRandomPlaceholderPassword();

  const existingUser = await User.findOne({ email: normalizedEmail }).select("+password");
  let user;

  if (existingUser) {
    if (existingUser.role !== "UNIVERSITY_ADMIN") {
      const error = new Error("An account with this email already exists");
      error.statusCode = 409;
      error.code = "DUPLICATE_EMAIL";
      throw error;
    }

    if (!existingUser.universityId?.equals(university._id)) {
      const error = new Error("This email belongs to an administrator for another university");
      error.statusCode = 409;
      throw error;
    }

    if (existingUser.status === "ACTIVE") {
      const error = new Error("This university administrator account is already active");
      error.statusCode = 409;
      throw error;
    }

    if (existingUser.status === "SUSPENDED") {
      const error = new Error("This university administrator account is suspended");
      error.statusCode = 403;
      throw error;
    }

    existingUser.name = data.name;
    existingUser.password = placeholderPassword;
    existingUser.status = "INVITED";
    existingUser.invitationTokenHash = hashToken(token);
    existingUser.invitationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await existingUser.save();
    user = toSafeUser(existingUser);
  } else {
    user = await createUser({
      name: data.name,
      email: normalizedEmail,
      password: placeholderPassword,
      role: "UNIVERSITY_ADMIN",
      universityId: university._id,
      status: "INVITED",
      invitationTokenHash: hashToken(token),
      invitationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
  }

  try {
    await sendInvitationEmail({
      to: data.email,
      name: data.name,
      universityName: university.name,
      token,
    });
  } catch (error) {
    return {
      ...user,
      invitationDelivery: "FAILED",
      invitationError:
        error.code === "SMTP_NOT_CONFIGURED"
          ? "SMTP_NOT_CONFIGURED"
          : "EMAIL_PROVIDER_REJECTED",
    };
  }

  return {
    ...user,
    invitationDelivery: "ACCEPTED",
  };
};

export const createEventOrganizer = async (data, universityId) => {
  const university = await University.findOne({
    _id: universityId,
    isActive: true,
  });

  if (!university) {
    const error = new Error("Your university is missing or inactive");
    error.statusCode = 403;
    throw error;
  }

  return createUser({
    name: data.name,
    email: data.email,
    password: data.password,
    role: "EVENT_ORGANIZER",
    universityId: university._id,
    status: "ACTIVE",
  });
};

export const listUsers = async ({ actor, page, limit, role, status }) => {
  const filter = {};

  if (actor.role === "UNIVERSITY_ADMIN") {
    filter.universityId = actor.universityId;
  }

  if (role) {
    filter.role = role;
  }

  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password")
      .populate("universityId", "name acronym isActive")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const updateAccountStatus = async ({ actor, targetId, status }) => {
  if (!mongoose.isValidObjectId(targetId)) {
    const error = new Error("Invalid user ID");
    error.statusCode = 400;
    throw error;
  }

  const target = await User.findById(targetId);
  if (!target) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (target._id.equals(actor._id)) {
    const error = new Error("You cannot modify your own account");
    error.statusCode = 403;
    throw error;
  }

  if (actor.role === "UNIVERSITY_ADMIN") {
    if (
      target.role === "PLATFORM_ADMIN" ||
      target.role === "UNIVERSITY_ADMIN"
    ) {
      const error = new Error("University administrators cannot modify this account");
      error.statusCode = 403;
      throw error;
    }

    if (!actor.universityId || !target.universityId?.equals(actor.universityId)) {
      const error = new Error("User is outside your university");
      error.statusCode = 403;
      throw error;
    }
  }

  target.status = status;
  await target.save();
  return toSafeUser(target);
};

export const listUniversityDirectory = async ({ actor, universityId, page, limit, role, status, search }) => {
  if (!mongoose.isValidObjectId(universityId)) {
    const error = new Error("Invalid university ID");
    error.statusCode = 400;
    throw error;
  }

  if (actor.role === "UNIVERSITY_ADMIN") {
    if (!actor.universityId?.equals(universityId)) {
      const error = new Error("User is outside your university");
      error.statusCode = 403;
      throw error;
    }
  } else if (actor.role !== "PLATFORM_ADMIN") {
    const error = new Error("You do not have permission to view this directory");
    error.statusCode = 403;
    throw error;
  }

  const filter = {
    universityId,
    role: { $ne: "PLATFORM_ADMIN" },
  };
  if (role) filter.role = role;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password")
      .populate("universityId", "name acronym isActive")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

export const resendUniversityAdminInvitation = async ({ actor, targetId }) => {
  if (!mongoose.isValidObjectId(targetId)) {
    const error = new Error("Invalid user ID");
    error.statusCode = 400;
    throw error;
  }

  if (actor.role !== "PLATFORM_ADMIN") {
    const error = new Error("Only Platform Administrators can resend this invitation");
    error.statusCode = 403;
    throw error;
  }

  const target = await User.findById(targetId).populate(
    "universityId",
    "name acronym"
  );

  if (!target || target.role !== "UNIVERSITY_ADMIN") {
    const error = new Error("University Administrator not found");
    error.statusCode = 404;
    throw error;
  }

  if (target.status === "ACTIVE") {
    const error = new Error("This account is already active");
    error.statusCode = 409;
    throw error;
  }

  if (target.status === "SUSPENDED") {
    const error = new Error("A suspended account cannot be invited");
    error.statusCode = 409;
    throw error;
  }

  const token = generateSecureToken();
  target.status = "INVITED";
  target.invitationTokenHash = hashToken(token);
  target.invitationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await target.save();

  try {
    await sendInvitationEmail({
      to: target.email,
      name: target.name,
      universityName: target.universityId?.name || "your university",
      token,
    });
    return { ...toSafeUser(target), invitationDelivery: "ACCEPTED" };
  } catch (error) {
    return {
      ...toSafeUser(target),
      invitationDelivery: "FAILED",
      invitationError:
        error.code === "SMTP_NOT_CONFIGURED"
          ? "SMTP_NOT_CONFIGURED"
          : "EMAIL_PROVIDER_REJECTED",
    };
  }
};
