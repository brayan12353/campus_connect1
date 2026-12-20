import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  changeAccountStatus,
  createEventOrganizer,
  createUniversityAdmin,
  getUsers,
  resendInvitation,
  getUniversityDirectory,
} from "../controllers/userManagementController.js";

const router = express.Router();

router.post(
  "/university-admins",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN"),
  createUniversityAdmin
);

router.post(
  "/event-organizers",
  authenticate,
  authorizeRoles("UNIVERSITY_ADMIN"),
  createEventOrganizer
);

router.get(
  "/",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN", "UNIVERSITY_ADMIN"),
  getUsers
);

router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN", "UNIVERSITY_ADMIN"),
  changeAccountStatus
);

router.post(
  "/:id/resend-invitation",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN"),
  resendInvitation
);

router.get(
  "/university/:id",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN", "UNIVERSITY_ADMIN"),
  getUniversityDirectory
);

export default router;
