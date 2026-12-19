import mongoose from "mongoose";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import User from "../models/User.js";

const serviceError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const isValidId = (id) =>
  typeof id === "string" && mongoose.isValidObjectId(id);

const releasePlace = async (eventId) => {
  await Event.updateOne(
    { _id: eventId, registeredCount: { $gt: 0 } },
    { $inc: { registeredCount: -1 } }
  );
};

export const registerForEvent = async (eventId, student) => {
  if (!isValidId(eventId)) {
    throw serviceError("Invalid event ID", 400);
  }

  if (!student.universityId) {
    throw serviceError("You are not assigned to a university", 403);
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw serviceError("Event not found", 404);
  }

  if (!event.universityId.equals(student.universityId)) {
    throw serviceError("Event does not belong to your university", 404);
  }

  if (event.status !== "PUBLISHED") {
    throw serviceError("Only published events can be registered for", 409);
  }

  if (event.endDate <= new Date()) {
    throw serviceError("This event has already ended", 409);
  }

  const existing = await Registration.findOne({
    studentId: student._id,
    eventId: event._id,
  });

  if (existing?.status === "REGISTERED") {
    throw serviceError("You are already registered for this event", 409);
  }

  const reservedEvent = await Event.findOneAndUpdate(
    {
      _id: event._id,
      status: "PUBLISHED",
      universityId: student.universityId,
      endDate: { $gt: new Date() },
      $expr: {
        $lt: [
          { $ifNull: ["$registeredCount", 0] },
          "$capacity",
        ],
      },
    },
    { $inc: { registeredCount: 1 } },
    { new: true }
  );

  if (!reservedEvent) {
    throw serviceError("Event capacity is full or registration is closed", 409);
  }

  try {
    if (existing) {
      const reactivated = await Registration.findOneAndUpdate(
        {
          _id: existing._id,
          studentId: student._id,
          eventId: event._id,
          status: "CANCELLED",
        },
        {
          $set: {
            status: "REGISTERED",
            attendanceStatus: "NOT_MARKED",
            registeredAt: new Date(),
            cancelledAt: null,
            attendanceMarkedAt: null,
            attendanceMarkedBy: null,
            universityId: student.universityId,
          },
        },
        { new: true }
      );

      if (!reactivated) {
        throw serviceError("Registration could not be reactivated", 409);
      }

      return reactivated;
    }

    return await Registration.create({
      studentId: student._id,
      eventId: event._id,
      universityId: student.universityId,
      status: "REGISTERED",
      attendanceStatus: "NOT_MARKED",
      registeredAt: new Date(),
    });
  } catch (error) {
    await releasePlace(event._id);
    if (error.statusCode) {
      throw error;
    }
    if (error.code === 11000) {
      throw serviceError("You are already registered for this event", 409);
    }
    throw serviceError("Unable to complete registration", 500);
  }
};

export const cancelRegistration = async (eventId, student) => {
  if (!isValidId(eventId)) {
    throw serviceError("Invalid event ID", 400);
  }

  const registration = await Registration.findOneAndUpdate(
    {
      eventId,
      studentId: student._id,
      status: "REGISTERED",
    },
    {
      $set: {
        status: "CANCELLED",
        cancelledAt: new Date(),
      },
    },
    { new: true }
  );

  if (!registration) {
    throw serviceError("Active registration not found", 404);
  }

  await releasePlace(eventId);
  return registration;
};

export const listMyRegistrations = async ({
  student,
  page,
  limit,
  status,
}) => {
  const filter = { studentId: student._id };
  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [registrations, total] = await Promise.all([
    Registration.find(filter)
      .populate(
        "eventId",
        "title category venue startDate endDate status capacity registeredCount"
      )
      .sort({ registeredAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Registration.countDocuments(filter),
  ]);

  return {
    registrations,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const authorizeEventManager = (actor, event) => {
  if (actor.role === "PLATFORM_ADMIN") {
    return;
  }

  if (actor.role === "EVENT_ORGANIZER") {
    if (!event.organizerId.equals(actor._id)) {
      throw serviceError("Event not found", 404);
    }
    return;
  }

  if (actor.role === "UNIVERSITY_ADMIN") {
    if (!actor.universityId || !event.universityId.equals(actor.universityId)) {
      throw serviceError("Event not found", 404);
    }
    return;
  }

  throw serviceError("You do not have permission to manage this event", 403);
};

export const getEventForManager = async (eventId, actor) => {
  if (!isValidId(eventId)) {
    throw serviceError("Invalid event ID", 400);
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw serviceError("Event not found", 404);
  }

  authorizeEventManager(actor, event);
  return event;
};

export const listEventRegistrations = async ({
  eventId,
  actor,
  page,
  limit,
  status,
  attendanceStatus,
}) => {
  const event = await getEventForManager(eventId, actor);
  const filter = { eventId: event._id };

  if (status) {
    filter.status = status;
  }
  if (attendanceStatus) {
    filter.attendanceStatus = attendanceStatus;
  }

  const skip = (page - 1) * limit;
  const [registrations, total] = await Promise.all([
    Registration.find(filter)
      .populate("studentId", "name email role")
      .sort({ registeredAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Registration.countDocuments(filter),
  ]);

  return {
    event,
    registrations,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const markAttendance = async ({
  eventId,
  registrationId,
  attendanceStatus,
  actor,
}) => {
  if (!isValidId(eventId) || !isValidId(registrationId)) {
    throw serviceError("Invalid event or registration ID", 400);
  }

  const event = await getEventForManager(eventId, actor);

  if (event.startDate > new Date()) {
    throw serviceError("Attendance cannot be marked before the event starts", 409);
  }

  const registration = await Registration.findOne({
    _id: registrationId,
    eventId: event._id,
  });

  if (!registration) {
    throw serviceError("Registration not found", 404);
  }

  if (registration.status !== "REGISTERED") {
    throw serviceError("Only active registrations can receive attendance", 409);
  }

  registration.attendanceStatus = attendanceStatus;
  registration.attendanceMarkedAt = new Date();
  registration.attendanceMarkedBy = actor._id;
  await registration.save();
  return registration;
};

export const getRegistrationStatistics = async (eventId, actor) => {
  const event = await getEventForManager(eventId, actor);

  const [totalRegistered, totalCancelled, present, absent, notMarked] =
    await Promise.all([
      Registration.countDocuments({ eventId: event._id, status: "REGISTERED" }),
      Registration.countDocuments({ eventId: event._id, status: "CANCELLED" }),
      Registration.countDocuments({
        eventId: event._id,
        status: "REGISTERED",
        attendanceStatus: "PRESENT",
      }),
      Registration.countDocuments({
        eventId: event._id,
        status: "REGISTERED",
        attendanceStatus: "ABSENT",
      }),
      Registration.countDocuments({
        eventId: event._id,
        status: "REGISTERED",
        attendanceStatus: "NOT_MARKED",
      }),
    ]);

  return {
    totalRegistered,
    totalCancelled,
    present,
    absent,
    notMarked,
    availablePlaces: Math.max(event.capacity - totalRegistered, 0),
  };
};
