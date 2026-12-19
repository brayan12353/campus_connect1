import { registerSchema, loginSchema } from "../validators/authValidators.js";
import University from "../models/University.js";
import {
  authenticateUser,
  registerStudent,
  toSafeUser,
} from "../services/authService.js";

const formatValidationError = (error) => {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
};

export const register = async (req, res) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: formatValidationError(result.error),
    });
  }

  try {
    const user = await registerStudent(result.data);
    return res.status(201).json({
      success: true,
      message: "Student account registered successfully",
      data: user,
    });
  } catch (error) {
    if (error.code === "DUPLICATE_EMAIL" || error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    if (error.code === "INVALID_UNIVERSITY") {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Registration failed");
    return res.status(500).json({
      success: false,
      message: "Unable to register account",
    });
  }
};

export const login = async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: formatValidationError(result.error),
    });
  }

  try {
    const { token, user } = await authenticateUser(result.data);
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: { token, user },
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Login failed");
    return res.status(500).json({
      success: false,
      message: "Unable to login",
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const profile = toSafeUser(req.user);

    if (req.user.universityId) {
      profile.universityId = await University.findById(req.user.universityId).lean();
    }

    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile",
    });
  }
};

export const logout = async (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logout acknowledged. Discard the JWT on the client; this stateless MVP does not invalidate tokens server-side.",
  });
};
