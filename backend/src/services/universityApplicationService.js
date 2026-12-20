import mongoose from "mongoose";
import UniversityApplication from "../models/UniversityApplication.js";
import University from "../models/University.js";

const serviceError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const submitUniversityApplication = async (data) => {
  const [activeDuplicate, approvedDuplicate] = await Promise.all([
    UniversityApplication.findOne({
      acronym: data.acronym,
      status: "PENDING",
    }),
    UniversityApplication.findOne({
      $or: [{ acronym: data.acronym }, { officialEmail: data.officialEmail }],
      status: "APPROVED",
    }),
  ]);

  if (activeDuplicate) {
    throw serviceError("A pending application already exists for this acronym", 409);
  }

  if (approvedDuplicate) {
    throw serviceError("An approved application already exists for this university", 409);
  }

  const existingUniversity = await University.findOne({
    $or: [{ acronym: data.acronym }, { email: data.officialEmail }, { name: data.universityName }],
  });

  if (existingUniversity) {
    throw serviceError("A university with these details already exists", 409);
  }

  const duplicateEmail = await UniversityApplication.findOne({
    officialEmail: data.officialEmail,
    status: "PENDING",
  });
  if (duplicateEmail) {
    throw serviceError("A pending application already exists for this official email", 409);
  }

  return UniversityApplication.create({
    ...data,
    status: "PENDING",
  });
};

export const listUniversityApplications = async ({ page, limit, status, search }) => {
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { universityName: { $regex: search, $options: "i" } },
      { acronym: { $regex: search, $options: "i" } },
      { officialEmail: { $regex: search, $options: "i" } },
      { representativeName: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;
  const [applications, total] = await Promise.all([
    UniversityApplication.find(filter)
      .populate("reviewedBy", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    UniversityApplication.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

export const getUniversityApplication = async (applicationId) => {
  if (!mongoose.isValidObjectId(applicationId)) {
    throw serviceError("Invalid application ID", 400);
  }

  const application = await UniversityApplication.findById(applicationId)
    .populate("reviewedBy", "name email role");
  if (!application) throw serviceError("Application not found", 404);
  return application;
};

export const approveUniversityApplication = async (applicationId, reviewer) => {
  if (!mongoose.isValidObjectId(applicationId)) {
    throw serviceError("Invalid application ID", 400);
  }

  const application = await UniversityApplication.findById(applicationId);
  if (!application) throw serviceError("Application not found", 404);
  if (application.status !== "PENDING") {
    throw serviceError("Only pending applications can be approved", 409);
  }

  const existingUniversity = await University.findOne({
    $or: [
      { acronym: application.acronym },
      { email: application.officialEmail },
      { name: application.universityName },
    ],
  });

  if (existingUniversity) {
    throw serviceError("A university with these details already exists", 409);
  }

  let university;
  try {
    university = await University.create({
      name: application.universityName,
      acronym: application.acronym,
      email: application.officialEmail,
      address: application.address,
      website: application.website || "",
      logo: application.logo || "",
      description: application.description || "",
      isActive: true,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw serviceError("A university with these details already exists", 409);
    }
    throw error;
  }

  application.status = "APPROVED";
  application.reviewedBy = reviewer._id;
  application.reviewedAt = new Date();
  application.rejectionReason = "";
  try {
    await application.save();
  } catch (error) {
    await University.deleteOne({ _id: university._id });
    throw error;
  }

  return { application, university };
};

export const rejectUniversityApplication = async (
  applicationId,
  rejectionReason,
  reviewer
) => {
  if (!mongoose.isValidObjectId(applicationId)) {
    throw serviceError("Invalid application ID", 400);
  }

  const application = await UniversityApplication.findById(applicationId);
  if (!application) throw serviceError("Application not found", 404);
  if (application.status !== "PENDING") {
    throw serviceError("Only pending applications can be rejected", 409);
  }

  application.status = "REJECTED";
  application.rejectionReason = rejectionReason;
  application.reviewedBy = reviewer._id;
  application.reviewedAt = new Date();
  await application.save();
  return application;
};
