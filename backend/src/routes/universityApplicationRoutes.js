import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  approveApplication,
  getApplication,
  listApplications,
  rejectApplication,
  submitApplication,
} from "../controllers/universityApplicationController.js";

const router = express.Router();

router.post("/apply", submitApplication);
router.post("/", submitApplication);
router.get(
  "/",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN"),
  listApplications
);
router.get(
  "/:id",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN"),
  getApplication
);
router.patch(
  "/:id/approve",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN"),
  approveApplication
);
router.patch(
  "/:id/reject",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN"),
  rejectApplication
);

export default router;
