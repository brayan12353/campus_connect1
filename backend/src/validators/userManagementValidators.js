import { z } from "zod";

const securePassword = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must not exceed 72 characters")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[0-9]/, "Password must include a number");

export const createUniversityAdminSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.email("Invalid email address").trim().toLowerCase(),
    password: securePassword,
    universityId: z
      .string()
      .trim()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid university ID"),
  })
  .strict();

export const createEventOrganizerSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.email("Invalid email address").trim().toLowerCase(),
    password: securePassword,
  })
  .strict();

export const listUsersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  role: z
    .enum([
      "PLATFORM_ADMIN",
      "UNIVERSITY_ADMIN",
      "EVENT_ORGANIZER",
      "STUDENT",
    ])
    .optional(),
  status: z.enum(["ACTIVE", "PENDING", "SUSPENDED"]).optional(),
});

export const accountStatusSchema = z
  .object({
    status: z.enum(["ACTIVE", "SUSPENDED"], {
      message: "Status must be ACTIVE or SUSPENDED",
    }),
  })
  .strict();
