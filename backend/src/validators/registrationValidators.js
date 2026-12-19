import { z } from "zod";

export const registrationListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["REGISTERED", "CANCELLED"]).optional(),
});

export const attendeeListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["REGISTERED", "CANCELLED"]).optional(),
  attendanceStatus: z.enum(["NOT_MARKED", "PRESENT", "ABSENT"]).optional(),
});

export const attendanceSchema = z
  .object({
    attendanceStatus: z.enum(["PRESENT", "ABSENT"]),
  })
  .strict();
