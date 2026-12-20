import {
  universityApplicationCreateSchema,
  universityApplicationListSchema,
  universityApplicationRejectSchema,
} from "../validators/universityApplicationValidators.js";
import {
  approveUniversityApplication,
  getUniversityApplication,
  listUniversityApplications,
  rejectUniversityApplication,
  submitUniversityApplication,
} from "../services/universityApplicationService.js";

const validationResponse = (res, error) => ({
  status: res.status(400).json({
    success: false,
    message: "Validation failed",
    errors: error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  }),
});

const sendError = (res, error) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A duplicate application or university already exists",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Unable to complete university application request",
  });
};

export const submitApplication = async (req, res) => {
  const result = universityApplicationCreateSchema.safeParse(req.body);
  if (!result.success) return validationResponse(res, result.error);

  try {
    const application = await submitUniversityApplication(result.data);
    return res.status(201).json({
      success: true,
      message:
        "Your university affiliation application has been submitted for review.",
      data: {
        _id: application._id,
        universityName: application.universityName,
        acronym: application.acronym,
        officialEmail: application.officialEmail,
        status: application.status,
        createdAt: application.createdAt,
      },
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const listApplications = async (req, res) => {
  const result = universityApplicationListSchema.safeParse(req.query);
  if (!result.success) return validationResponse(res, result.error);

  try {
    const data = await listUniversityApplications(result.data);
    return res.status(200).json({
      success: true,
      data: data.applications,
      pagination: data.pagination,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const getApplication = async (req, res) => {
  try {
    const application = await getUniversityApplication(req.params.id);
    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    return sendError(res, error);
  }
};

export const approveApplication = async (req, res) => {
  try {
    const data = await approveUniversityApplication(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "University application approved and university activated",
      data,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const rejectApplication = async (req, res) => {
  const result = universityApplicationRejectSchema.safeParse(req.body);
  if (!result.success) return validationResponse(res, result.error);

  try {
    const application = await rejectUniversityApplication(
      req.params.id,
      result.data.rejectionReason,
      req.user
    );
    return res.status(200).json({
      success: true,
      message: "University application rejected",
      data: application,
    });
  } catch (error) {
    return sendError(res, error);
  }
};
