import mongoose from "mongoose";
import User from "../models/User.js";
import University from "../models/University.js";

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
  const existingUser = await User.findOne({ email: data.email });
  if (existingUser) {
    const error = new Error("An account with this email already exists");
    error.statusCode = 409;
    error.code = "DUPLICATE_EMAIL";
    throw error;
  }

  const user = await User.create(data);
  return toSafeUser(user);
};

export const createUniversityAdmin = async (data) => {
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

  return createUser({
    name: data.name,
    email: data.email,
    password: data.password,
    role: "UNIVERSITY_ADMIN",
    universityId: university._id,
    status: "ACTIVE",
  });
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
