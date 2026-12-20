import {
  accountStatusSchema,
  createEventOrganizerSchema,
  createUniversityAdminSchema,
  listUsersSchema,
} from "../validators/userManagementValidators.js";
import {
  createEventOrganizer as createEventOrganizerAccount,
  createUniversityAdmin as createUniversityAdminAccount,
  listUsers,
  listUniversityDirectory,
  resendUniversityAdminInvitation,
  updateAccountStatus,
} from "../services/userManagementService.js";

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

const sendServiceError = (res, error) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === "DUPLICATE_EMAIL" || error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Unable to complete user management request",
  });
};

export const createUniversityAdmin = async (req, res) => {
  const result = createUniversityAdminSchema.safeParse(req.body);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const user = await createUniversityAdminAccount(result.data);
    return res.status(201).json({
      success: true,
      message: "University administrator created successfully",
      data: user,
    });
  } catch (error) {
    return sendServiceError(res, error);
  }
};

export const createEventOrganizer = async (req, res) => {
  const result = createEventOrganizerSchema.safeParse(req.body);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const user = await createEventOrganizerAccount(result.data, req.user.universityId);
    return res.status(201).json({
      success: true,
      message: "Event organizer created successfully",
      data: user,
    });
  } catch (error) {
    return sendServiceError(res, error);
  }
};

export const getUsers = async (req, res) => {
  const result = listUsersSchema.safeParse(req.query);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const data = await listUsers({
      actor: req.user,
      ...result.data,
    });

    return res.status(200).json({
      success: true,
      data: data.users,
      pagination: data.pagination,
    });
  } catch (error) {
    return sendServiceError(res, error);
  }
};

export const changeAccountStatus = async (req, res) => {
  const result = accountStatusSchema.safeParse(req.body);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const user = await updateAccountStatus({
      actor: req.user,
      targetId: req.params.id,
      status: result.data.status,
    });

    return res.status(200).json({
      success: true,
      message: `Account ${result.data.status.toLowerCase()} successfully`,
      data: user,
    });
  } catch (error) {
    return sendServiceError(res, error);
  }
};

export const resendInvitation = async (req, res) => {
  try {
    const user = await resendUniversityAdminInvitation({
      actor: req.user,
      targetId: req.params.id,
    });

    return res.status(200).json({
      success: true,
      message:
        user.invitationDelivery === "ACCEPTED"
          ? "Invitation resent successfully"
          : "Invitation account updated, but email delivery failed",
      data: user,
    });
  } catch (error) {
    return sendServiceError(res, error);
  }
};

export const getUniversityDirectory = async (req, res) => {
  try {
    const data = await listUniversityDirectory({
      actor: req.user,
      universityId: req.params.id,
      page: Math.max(Number(req.query.page) || 1, 1),
      limit: Math.min(Math.max(Number(req.query.limit) || 20, 1), 100),
      role: req.query.role || undefined,
      status: req.query.status || undefined,
      search: req.query.search || undefined,
    });

    return res.status(200).json({
      success: true,
      data: data.users,
      users: data.users,
      pagination: data.pagination,
    });
  } catch (error) {
    return sendServiceError(res, error);
  }
};
