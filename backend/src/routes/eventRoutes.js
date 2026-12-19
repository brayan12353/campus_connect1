import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { optionalAuthenticate } from "../middleware/optionalAuthMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  cancelEventController,
  createEventController,
  deleteEventController,
  getEventController,
  getPendingEventsController,
  listEventsController,
  publishEventController,
  reviewEventController,
  submitEventController,
  updateEventController,
} from "../controllers/eventController.js";
import {
  cancelRegistrationController,
  getRegistrationStatisticsController,
  listEventRegistrationsController,
  markAttendanceController,
  registerForEventController,
} from "../controllers/registrationController.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorizeRoles("EVENT_ORGANIZER"),
  createEventController
);

router.post(
  "/:id/register",
  authenticate,
  authorizeRoles("STUDENT"),
  registerForEventController
);

router.delete(
  "/:id/register",
  authenticate,
  authorizeRoles("STUDENT"),
  cancelRegistrationController
);

router.get(
  "/",
  optionalAuthenticate,
  listEventsController
);

router.get(
  "/pending",
  authenticate,
  authorizeRoles("UNIVERSITY_ADMIN"),
  getPendingEventsController
);

router.patch(
  "/:id",
  authenticate,
  authorizeRoles("EVENT_ORGANIZER"),
  updateEventController
);

router.post(
  "/:id/submit",
  authenticate,
  authorizeRoles("EVENT_ORGANIZER"),
  submitEventController
);

router.patch(
  "/:id/review",
  authenticate,
  authorizeRoles("UNIVERSITY_ADMIN"),
  reviewEventController
);

router.get(
  "/:id/registrations/stats",
  authenticate,
  authorizeRoles("EVENT_ORGANIZER", "UNIVERSITY_ADMIN", "PLATFORM_ADMIN"),
  getRegistrationStatisticsController
);

router.get(
  "/:id/registrations",
  authenticate,
  authorizeRoles("EVENT_ORGANIZER", "UNIVERSITY_ADMIN", "PLATFORM_ADMIN"),
  listEventRegistrationsController
);

router.patch(
  "/:id/registrations/:registrationId/attendance",
  authenticate,
  authorizeRoles("EVENT_ORGANIZER", "UNIVERSITY_ADMIN", "PLATFORM_ADMIN"),
  markAttendanceController
);

router.post(
  "/:id/publish",
  authenticate,
  authorizeRoles("UNIVERSITY_ADMIN"),
  publishEventController
);

router.patch(
  "/:id/cancel",
  authenticate,
  authorizeRoles("EVENT_ORGANIZER", "UNIVERSITY_ADMIN", "PLATFORM_ADMIN"),
  cancelEventController
);

router.delete(
  "/:id",
  authenticate,
  authorizeRoles("EVENT_ORGANIZER", "UNIVERSITY_ADMIN", "PLATFORM_ADMIN"),
  deleteEventController
);

router.get(
  "/:id",
  optionalAuthenticate,
  getEventController
);

export default router;
