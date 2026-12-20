import University from "../models/University.js";
import User from "../models/User.js";
import Event from "../models/Event.js";
import { sendUniversityRegistrationEmail } from "../services/emailService.js";
import {
  universityCreateSchema,
  universityIdSchema,
  universityUpdateSchema,
} from "../validators/universityValidators.js";

const validationResponse = (res, error) => {
  return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors: error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  });
};

const universityServiceError = (res, error) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A university with this name or acronym already exists",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Unable to complete university request",
  });
};

export const createUniversity = async (req, res) => {
  const result = universityCreateSchema.safeParse(req.body);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const { name, acronym, email, address, logo, website, description, isActive } =
      result.data;

    const university = await University.create({
      name,
      acronym,
      email,
      address,
      logo,
      website,
      description,
      isActive,
    });

    let emailStatus = {
      status: "PENDING",
      recipient: university.email,
    };

    try {
      const emailResult = await sendUniversityRegistrationEmail({
        to: university.email,
        universityName: university.name,
      });
      emailStatus = {
        status: "SMTP_ACCEPTED",
        recipient: university.email,
        messageId: emailResult?.messageId || null,
      };
    } catch (error) {
      emailStatus = {
        status: "FAILED",
        recipient: university.email,
        reason:
          error.code === "SMTP_NOT_CONFIGURED"
            ? "SMTP_NOT_CONFIGURED"
            : "EMAIL_PROVIDER_REJECTED",
      };
    }

    res.status(201).json({
      success: true,
      message: "University created successfully",
      data: university,
      emailStatus,
    });
  } catch (error) {
    return universityServiceError(res, error);
  }
};

export const getUniversities = async (req, res) => {
  try {
    const universities = await University.find();

    res.status(200).json({
      success: true,
      count: universities.length,
      data: universities,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve universities",
    });
  }
};
export const getUniversityById = async (req, res) => {
  const result = universityIdSchema.safeParse(req.params);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const { id } = result.data;

    const university = await University.findById(id);

    if (!university) {
      return res.status(404).json({
        success: false,
        message: "University not found",
      });
    }

    res.status(200).json({
      success: true,
      data: university,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve university",
    });
  }
};
export const updateUniversity = async (req, res) => {
  const paramsResult = universityIdSchema.safeParse(req.params);
  if (!paramsResult.success) {
    return validationResponse(res, paramsResult.error);
  }

  const bodyResult = universityUpdateSchema.safeParse(req.body);
  if (!bodyResult.success) {
    return validationResponse(res, bodyResult.error);
  }

  try {
    const { id } = paramsResult.data;

    const university = await University.findByIdAndUpdate(
      id,
      bodyResult.data,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!university) {
      return res.status(404).json({
        success: false,
        message: "University not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "University updated successfully",
      data: university,
    });
  } catch (error) {
    return universityServiceError(res, error);
  }
};
export const deleteUniversity = async (req, res) => {
  const result = universityIdSchema.safeParse(req.params);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const { id } = result.data;
    const university = await University.findById(id);

    if (!university) {
      return res.status(404).json({
        success: false,
        message: "University not found",
      });
    }

    const protectedIdentity =
      university.acronym?.toUpperCase() === "IUGET" ||
      university.name?.toUpperCase().includes("IUGET");

    if (protectedIdentity) {
      return res.status(409).json({
        success: false,
        message: "IUGET is a protected university record and cannot be deleted",
      });
    }

    const [linkedUsers, linkedEvents] = await Promise.all([
      User.exists({ universityId: university._id }),
      Event.exists({ universityId: university._id }),
    ]);

    if (linkedUsers || linkedEvents) {
      return res.status(409).json({
        success: false,
        message:
          "This university has linked accounts or events and cannot be deleted",
      });
    }

    await University.deleteOne({ _id: university._id });

    res.status(200).json({
      success: true,
      message: "University deleted successfully",
      data: university,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete university",
    });
  }
};