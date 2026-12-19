import {
  attendeeListSchema,
  attendanceSchema,
  registrationListSchema,
} from "../validators/registrationValidators.js";
import {
  cancelRegistration,
  getRegistrationStatistics,
  listEventRegistrations,
  listMyRegistrations,
  markAttendance,
  registerForEvent,
} from "../services/registrationService.js";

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

const sendError = (res, error) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Unable to complete registration request",
  });
};

export const registerForEventController = async (req, res) => {
  try {
    const registration = await registerForEvent(req.params.id, req.user);
    return res.status(201).json({
      success: true,
      message: "Event registration successful",
      data: registration,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const cancelRegistrationController = async (req, res) => {
  try {
    const registration = await cancelRegistration(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Event registration cancelled",
      data: registration,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const listMyRegistrationsController = async (req, res) => {
  const result = registrationListSchema.safeParse(req.query);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const data = await listMyRegistrations({
      student: req.user,
      ...result.data,
    });

    return res.status(200).json({
      success: true,
      data: data.registrations,
      pagination: data.pagination,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const listEventRegistrationsController = async (req, res) => {
  const result = attendeeListSchema.safeParse(req.query);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const data = await listEventRegistrations({
      eventId: req.params.id,
      actor: req.user,
      ...result.data,
    });

    return res.status(200).json({
      success: true,
      data: data.registrations,
      pagination: data.pagination,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const markAttendanceController = async (req, res) => {
  const result = attendanceSchema.safeParse(req.body);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const registration = await markAttendance({
      eventId: req.params.id,
      registrationId: req.params.registrationId,
      attendanceStatus: result.data.attendanceStatus,
      actor: req.user,
    });

    return res.status(200).json({
      success: true,
      message: "Attendance marked successfully",
      data: registration,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const getRegistrationStatisticsController = async (req, res) => {
  try {
    const statistics = await getRegistrationStatistics(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    return sendError(res, error);
  }
};
