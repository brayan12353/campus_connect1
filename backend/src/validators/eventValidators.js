import { z } from "zod";

const dateSchema = z.coerce
  .date({ message: "Invalid date" })
  .refine((date) => date instanceof Date && !Number.isNaN(date.getTime()), "Invalid date");

const eventFields = {
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(100),
  venue: z.string().trim().min(2).max(250),
  startDate: dateSchema,
  endDate: dateSchema,
  capacity: z.coerce.number().int().positive(),
  coverImage: z.string().trim().max(500).optional(),
};

export const eventCreateSchema = z
  .object({
    ...eventFields,
  })
  .strict()
  .refine((value) => value.endDate > value.startDate, {
    message: "End date must be later than start date",
    path: ["endDate"],
  });

export const eventUpdateSchema = z
  .object({
    title: z.string().trim().min(3).max(200).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    category: z.string().trim().min(2).max(100).optional(),
    venue: z.string().trim().min(2).max(250).optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    capacity: z.coerce.number().int().positive().optional(),
    coverImage: z.string().trim().max(500).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const eventReviewSchema = z
  .object({
    decision: z.enum(["APPROVE", "REJECT"]),
    rejectionReason: z.string().trim().min(5).max(1000).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.decision === "REJECT" && !value.rejectionReason) {
      context.addIssue({
        code: "custom",
        path: ["rejectionReason"],
        message: "Rejection reason is required",
      });
    }
  });

export const eventListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(200).optional(),
  category: z.string().trim().max(100).optional(),
  status: z
    .enum(["DRAFT", "PENDING", "APPROVED", "REJECTED", "PUBLISHED", "CANCELLED"])
    .optional(),
  sort: z.enum(["startDate", "-startDate"]).default("startDate"),
});
