import { z } from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid university ID");

export const universityCreateSchema = z
  .object({
    name: z.string().trim().min(2).max(150),
    acronym: z.string().trim().min(2).max(20),
    email: z.email("Invalid email address").trim().toLowerCase(),
    address: z.string().trim().min(2).max(250),
    logo: z.string().trim().max(500).optional(),
    website: z.string().trim().max(500).optional(),
    description: z.string().trim().max(3000).optional(),
    website: z.string().trim().max(500).optional(),
    description: z.string().trim().max(3000).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const universityUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    acronym: z.string().trim().min(2).max(20).optional(),
    email: z.email("Invalid email address").trim().toLowerCase().optional(),
    address: z.string().trim().min(2).max(250).optional(),
    logo: z.string().trim().max(500).optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const universityIdSchema = z.object({
  id: objectIdSchema,
});
