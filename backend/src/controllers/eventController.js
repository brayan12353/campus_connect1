import {
  eventCreateSchema,
  eventListSchema,
  eventReviewSchema,
  eventUpdateSchema,
} from "../validators/eventValidators.js";
import {
  cancelEvent,
  createEvent,
  deleteEvent,
  getEventByIdForActor,
  listEvents,
  listPendingEvents,
  publishEvent,
  reviewEvent,
  submitEvent,
  updateEvent,
} from "../services/eventService.js";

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
    message: "Unable to complete event request",
  });
};

export const createEventController = async (req, res) => {
  const result = eventCreateSchema.safeParse(req.body);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const event = await createEvent(result.data, req.user);
    return res.status(201).json({
      success: true,
      message: "Event created as draft",
      data: event,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const updateEventController = async (req, res) => {
  const result = eventUpdateSchema.safeParse(req.body);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const event = await updateEvent(req.params.id, result.data, req.user);
    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const submitEventController = async (req, res) => {
  try {
    const event = await submitEvent(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Event submitted for approval",
      data: event,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const getPendingEventsController = async (req, res) => {
  try {
    const events = await listPendingEvents(req.user);
    return res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const reviewEventController = async (req, res) => {
  const result = eventReviewSchema.safeParse(req.body);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const event = await reviewEvent(req.params.id, result.data, req.user);
    return res.status(200).json({
      success: true,
      message: `Event ${result.data.decision === "APPROVE" ? "approved" : "rejected"} successfully`,
      data: event,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const publishEventController = async (req, res) => {
  try {
    const event = await publishEvent(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Event published successfully",
      data: event,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const listEventsController = async (req, res) => {
  const result = eventListSchema.safeParse(req.query);
  if (!result.success) {
    return validationResponse(res, result.error);
  }

  try {
    const data = await listEvents({
      actor: req.user,
      ...result.data,
    });

    return res.status(200).json({
      success: true,
      data: data.events,
      pagination: data.pagination,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const getEventController = async (req, res) => {
  try {
    const event = await getEventByIdForActor(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const cancelEventController = async (req, res) => {
  try {
    const event = await cancelEvent(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Event cancelled successfully",
      data: event,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export const deleteEventController = async (req, res) => {
  try {
    await deleteEvent(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    return sendError(res, error);
  }
};
