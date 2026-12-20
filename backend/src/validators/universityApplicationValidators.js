import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
    "Must be a valid HTTP or HTTPS URL"
  )
  .optional();

export const universityApplicationCreateSchema = z
  .object({
    universityName: z.string().trim().min(3).max(150),
    acronym: z.string().trim().min(2).max(20).transform((value) => value.toUpperCase()),
    officialEmail: z.email("Invalid official email").trim().toLowerCase(),
    address: z.string().trim().min(5).max(250),
    website: optionalUrl,
    logo: optionalUrl,
    representativeName: z.string().trim().min(2).max(100),
    representativeEmail: z.email("Invalid representative email").trim().toLowerCase(),
    representativePhone: z.string().trim().max(30).optional(),
    representativePosition: z.string().trim().min(2).max(100),
    description: z.string().trim().min(20).max(3000),
    reasonForJoining: z.string().trim().max(2000).optional(),
  })
  .strict();

export const universityApplicationListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  search: z.string().trim().max(200).optional(),
});

export const universityApplicationRejectSchema = z
  .object({
    rejectionReason: z.string().trim().min(5).max(1000),
  })
  .strict();
