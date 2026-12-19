import mongoose from "mongoose";
import Event from "../models/Event.js";

const serviceError = (message, statusCode, code) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (code) {
    error.code = code;
  }
  return error;
};

export const getEventByIdForActor = async (eventId, actor) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw serviceError("Invalid event ID", 400);
  }

  const event = await Event.findById(eventId)
    .populate("universityId", "name acronym isActive")
    .populate("organizerId", "name email role")
    .populate("reviewedBy", "name email role");

  if (!event) {
    throw serviceError("Event not found", 404);
  }

  if (!actor) {
    if (event.status !== "PUBLISHED") {
      throw serviceError("Event not found", 404);
    }
    return event;
  }

  if (actor.role === "STUDENT") {
    if (event.status !== "PUBLISHED") {
      throw serviceError("Event not found", 404);
    }
    return event;
  }

  if (actor.role === "PLATFORM_ADMIN") {
    return event;
  }

  if (actor.role === "UNIVERSITY_ADMIN") {
    if (!actor.universityId || !event.universityId?._id?.equals(actor.universityId)) {
      throw serviceError("Event not found", 404);
    }
    return event;
  }

  if (actor.role === "EVENT_ORGANIZER") {
    const sameUniversity =
      actor.universityId && event.universityId?._id?.equals(actor.universityId);
    const ownsEvent = event.organizerId?._id?.equals(actor._id);

    if (!sameUniversity || (!ownsEvent && event.status !== "PUBLISHED")) {
      throw serviceError("Event not found", 404);
    }
    return event;
  }

  throw serviceError("Event not found", 404);
};

export const createEvent = async (data, actor) => {
  if (!actor.universityId) {
    throw serviceError("You are not assigned to a university", 403);
  }

  return Event.create({
    ...data,
    universityId: actor.universityId,
    organizerId: actor._id,
    status: "DRAFT",
  });
};

export const updateEvent = async (eventId, data, actor) => {
  const event = await getEventByIdForActor(eventId, actor);

  if (!event.universityId?._id?.equals(actor.universityId)) {
    throw serviceError("Event belongs to another university", 404);
  }

  if (!event.organizerId?._id?.equals(actor._id)) {
    throw serviceError("You can only edit your own events", 403);
  }

  if (!["DRAFT", "REJECTED"].includes(event.status)) {
    throw serviceError("This event cannot be edited in its current status", 409);
  }

  const startDate = data.startDate ?? event.startDate;
  const endDate = data.endDate ?? event.endDate;
  if (endDate <= startDate) {
    throw serviceError("End date must be later than start date", 400);
  }

  Object.assign(event, data);
  await event.save();
  return event;
};

export const submitEvent = async (eventId, actor) => {
  const event = await getEventByIdForActor(eventId, actor);

  if (!event.organizerId?._id?.equals(actor._id)) {
    throw serviceError("You can only submit your own events", 403);
  }

  if (!["DRAFT", "REJECTED"].includes(event.status)) {
    throw serviceError("This event cannot be submitted in its current status", 409);
  }

  event.status = "PENDING";
  event.rejectionReason = "";
  await event.save();
  return event;
};

export const listPendingEvents = async (actor) => {
  if (!actor.universityId) {
    throw serviceError("You are not assigned to a university", 403);
  }

  return Event.find({
    universityId: actor.universityId,
    status: "PENDING",
  })
    .populate("organizerId", "name email")
    .populate("universityId", "name acronym")
    .sort({ createdAt: -1 });
};

export const reviewEvent = async (eventId, data, actor) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw serviceError("Invalid event ID", 400);
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw serviceError("Event not found", 404);
  }

  if (!actor.universityId || !event.universityId.equals(actor.universityId)) {
    throw serviceError("Event not found", 404);
  }

  if (event.status !== "PENDING") {
    throw serviceError("Only pending events can be reviewed", 409);
  }

  event.reviewedBy = actor._id;
  event.reviewedAt = new Date();

  if (data.decision === "APPROVE") {
    event.status = "APPROVED";
    event.rejectionReason = "";
  } else {
    event.status = "REJECTED";
    event.rejectionReason = data.rejectionReason;
  }

  await event.save();
  return event;
};

export const publishEvent = async (eventId, actor) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw serviceError("Invalid event ID", 400);
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw serviceError("Event not found", 404);
  }

  if (!actor.universityId || !event.universityId.equals(actor.universityId)) {
    throw serviceError("Event not found", 404);
  }

  if (event.status !== "APPROVED") {
    throw serviceError("Only approved events can be published", 409);
  }

  event.status = "PUBLISHED";
  event.publishedAt = new Date();
  await event.save();
  return event;
};

export const listEvents = async ({ actor, page, limit, search, category, status, sort }) => {
  const filter = {};

  if (!actor) {
    filter.status = "PUBLISHED";
  } else if (actor.role === "STUDENT") {
    filter.status = "PUBLISHED";
  } else if (actor.role === "PLATFORM_ADMIN") {
    if (status) {
      filter.status = status;
    }
  } else if (actor.role === "UNIVERSITY_ADMIN") {
    filter.universityId = actor.universityId;
    if (status) {
      filter.status = status;
    }
  } else if (actor.role === "EVENT_ORGANIZER") {
    if (!actor.universityId) {
      throw serviceError("You are not assigned to a university", 403);
    }

    filter.$or = [
      { organizerId: actor._id },
      { universityId: actor.universityId, status: "PUBLISHED" },
    ];
    if (status) {
      filter.status = status;
    }
  }

  if (search) {
    filter.title = { $regex: search, $options: "i" };
  }

  if (category) {
    filter.category = category;
  }

  const skip = (page - 1) * limit;
  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate("universityId", "name acronym")
      .populate("organizerId", "name email")
      .sort({ [sort.replace("-", "")]: sort.startsWith("-") ? -1 : 1 })
      .skip(skip)
      .limit(limit),
    Event.countDocuments(filter),
  ]);

  return {
    events,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const cancelEvent = async (eventId, actor) => {
  const event = await getEventByIdForActor(eventId, actor);

  if (event.status === "CANCELLED") {
    throw serviceError("Event is already cancelled", 409);
  }

  if (actor.role === "EVENT_ORGANIZER") {
    if (!event.organizerId?._id?.equals(actor._id)) {
      throw serviceError("You can only cancel your own events", 403);
    }
  } else if (actor.role === "UNIVERSITY_ADMIN") {
    if (!actor.universityId || !event.universityId?._id?.equals(actor.universityId)) {
      throw serviceError("Event not found", 404);
    }
  }

  event.status = "CANCELLED";
  await event.save();
  return event;
};

export const deleteEvent = async (eventId, actor) => {
  const event = await getEventByIdForActor(eventId, actor);

  if (event.status === "PUBLISHED") {
    throw serviceError("Published events must be cancelled instead of deleted", 409);
  }

  if (actor.role === "EVENT_ORGANIZER") {
    if (!event.organizerId?._id?.equals(actor._id)) {
      throw serviceError("You can only delete your own events", 403);
    }
  }

  await Event.deleteOne({ _id: event._id });
};
