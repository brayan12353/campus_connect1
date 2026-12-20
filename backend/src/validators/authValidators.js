import { z } from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid university ID");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.email("Invalid email address").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must not exceed 72 characters")
    .regex(/[A-Z]/, "Password must include an uppercase letter")
    .regex(/[a-z]/, "Password must include a lowercase letter")
    .regex(/[0-9]/, "Password must include a number"),
  universityId: objectIdSchema,
});

export const loginSchema = z.object({
  email: z.email("Invalid email address").trim().toLowerCase(),
  password: z.string().min(1, "Password is required").max(72),
});

const securePasswordUpdate = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72)
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[0-9]/, "Password must include a number");

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    email: z.email("Invalid email address").trim().toLowerCase().optional(),
    avatarUrl: z
      .string()
      .trim()
      .max(1000)
      .refine(
        (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
        "Avatar URL must be a valid HTTP or HTTPS URL"
      )
      .optional(),
    password: securePasswordUpdate.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required");

const accountPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72)
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[0-9]/, "Password must include a number");

export const acceptInvitationSchema = z
  .object({
    token: z.string().trim().min(20).max(200),
    password: accountPasswordSchema,
  })
  .strict();

export const forgotPasswordSchema = z
  .object({
    email: z.email("Invalid email address").trim().toLowerCase(),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(20).max(200),
    password: accountPasswordSchema,
  })
  .strict();
