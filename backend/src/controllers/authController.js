import {
  acceptInvitationSchema,
  forgotPasswordSchema,
  loginSchema,
  profileUpdateSchema,
  registerSchema,
  resetPasswordSchema,
} from "../validators/authValidators.js";
import User from "../models/User.js";
import {
  findUserByToken,
  generateSecureToken,
  hashUserPassword,
  hashToken,
} from "../services/accountSecurityService.js";
import {
  sendPasswordResetEmail,
} from "../services/emailService.js";
import University from "../models/University.js";
import {
  authenticateUser,
  registerStudent,
  toSafeUser,
  updateUserProfile,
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

export const updateMe = async (req, res) => {
  const result = profileUpdateSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: formatValidationError(result.error),
    });
  }

  try {
    const profile = await updateUserProfile(req.user, result.data);
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: profile,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
};

export const acceptInvitation = async (req, res) => {
  const result = acceptInvitationSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: formatValidationError(result.error),
    });
  }

  try {
    const user = await findUserByToken({
      token: result.data.token,
      hashField: "invitationTokenHash",
      expiresField: "invitationExpiresAt",
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invitation is invalid, expired, or has already been used",
      });
    }

    if (user.status === "ACTIVE") {
      return res.status(409).json({
        success: false,
        message: "This account is already active",
      });
    }

    if (user.status === "SUSPENDED") {
      return res.status(403).json({
        success: false,
        message: "This account is suspended",
      });
    }

    if (user.role !== "UNIVERSITY_ADMIN") {
      return res.status(400).json({
        success: false,
        message: "This invitation is not valid for the account",
      });
    }

    if (!user.universityId) {
      return res.status(400).json({
        success: false,
        message: "This invitation is not linked to a university",
      });
    }

    user.password = await hashUserPassword(result.data.password);
    user.status = "ACTIVE";
    user.invitationTokenHash = null;
    user.invitationExpiresAt = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Account activated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to activate account",
    });
  }
};

const forgotPasswordAttempts = new Map();

export const forgotPassword = async (req, res) => {
  const result = forgotPasswordSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: formatValidationError(result.error),
    });
  }

  const normalizedEmail = result.data.email.trim().toLowerCase();
  const key = normalizedEmail;
  const now = Date.now();
  const attempt = forgotPasswordAttempts.get(key);
  if (attempt && attempt.count >= 5 && now - attempt.startedAt < 15 * 60 * 1000) {
    return res.status(429).json({
      success: false,
      message:
        "If an eligible account exists for this email, password recovery instructions have been sent.",
    });
  }

  if (!attempt || now - attempt.startedAt >= 15 * 60 * 1000) {
    forgotPasswordAttempts.set(key, { count: 1, startedAt: now });
  } else {
    attempt.count += 1;
  }

  const genericMessage =
    "If an eligible account exists for this email, password recovery instructions have been sent.";

  try {
    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (
      user &&
      user.status === "ACTIVE"
    ) {
      const token = generateSecureToken();
      user.passwordResetTokenHash = hashToken(token);
      user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();

      try {
        await sendPasswordResetEmail({
          to: user.email,
          name: user.name,
          token,
        });
      } catch (error) {
        console.error(
          "Password recovery email delivery failed:",
          JSON.stringify({
            emailType: "PASSWORD_RESET",
            recipientMasked: `${user.email.slice(0, 2)}***@${user.email.split("@")[1] || "unknown"}`,
            status: "FAILED",
            timestamp: new Date().toISOString(),
          })
        );
      }
    }
  } catch (error) {
    // Intentionally return the generic response to avoid account enumeration.
  }

  return res.status(200).json({
    success: true,
    message: genericMessage,
  });
};

export const resetPassword = async (req, res) => {
  const result = resetPasswordSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: formatValidationError(result.error),
    });
  }

  try {
    const user = await findUserByToken({
      token: result.data.token,
      hashField: "passwordResetTokenHash",
      expiresField: "passwordResetExpiresAt",
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Reset link is invalid, expired, or has already been used",
      });
    }

    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Password recovery is unavailable for this account",
      });
    }

    user.password = await hashUserPassword(result.data.password);
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to reset password",
    });
  }
};
