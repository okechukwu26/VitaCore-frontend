import { z } from "zod";
export enum MembershipType {
  OWNER = "OWNER",
  STANDARD = "STANDARD",
}

// Frontend mirror of the backend's sendInviteSchema — keep in sync by
// hand, or better, generate this from the backend's OpenAPI/zod schema
// if your project has that pipeline, so the two can't drift apart.
export const sendInviteSchema = z
  .object({
    email: z
      .string({ error: "is required" })
      .email("is invalid")
      .trim()
      .toLowerCase(),

    roleId: z.string({ error: "is required" }).min(1, "cannot be empty"),

    locationId: z.string().optional(),

    departmentId: z.string().optional(),

    firstName: z
      .string({ error: "is required" })
      .min(1, "cannot be empty")
      .trim(),

    lastName: z
      .string({ error: "is required" })
      .min(1, "cannot be empty")
      .trim(),

    type: z.enum(MembershipType, {
      error: "is required or invalid",
    }),
  })
  .refine((data) => !data.departmentId || !!data.locationId, {
    message: "location is required when department is provided",
    path: ["locationId"],
  });
