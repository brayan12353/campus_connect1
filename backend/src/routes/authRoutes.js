import express from "express";
import {
  acceptInvitation,
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resetPassword,
  updateMe,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, getMe);
router.patch("/me", authenticate, updateMe);
router.post("/logout", authenticate, logout);
router.post("/accept-invitation", acceptInvitation);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
