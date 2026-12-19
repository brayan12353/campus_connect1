import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import {
  listMyRegistrationsController,
} from "../controllers/registrationController.js";

const router = express.Router();

router.get(
  "/me",
  authenticate,
  authorizeRoles("STUDENT"),
  listMyRegistrationsController
);

export default router;
