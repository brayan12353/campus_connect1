import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

import {
  createUniversity,
  getUniversities,
  getUniversityById,
  updateUniversity,
  deleteUniversity,
} from "../controllers/universityController.js";

const router = express.Router();

router.get("/", getUniversities);
router.get("/:id", getUniversityById);
router.post(
  "/",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN"),
  createUniversity
);
router.patch(
  "/:id",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN"),
  updateUniversity
);
router.delete(
  "/:id",
  authenticate,
  authorizeRoles("PLATFORM_ADMIN"),
  deleteUniversity
);

export default router;