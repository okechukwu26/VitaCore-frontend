import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z.object({
  tenantName: z
    .string()
    .trim()
    .min(1, "Organization name is required")
    .max(100, "Organization name must be at most 100 characters"),
  ownerFirstName: z.string().trim().min(1, "First name is required"),
  ownerLastName: z.string().trim().min(1, "Last name is required"),
  ownerEmail: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  ownerPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters")
    .regex(/[a-z]/, "Password must contain a lowercase letter")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[0-9]/, "Password must contain a number"),
  currency: z.string().optional(),
  country: z.string().optional(),
  timezone: z.string().optional(),
});

export const patientLoginSchema = z.object({
  tenantId: z.string().min(1, "Please select your hospital or clinic"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const patientRegisterSchema = z.object({
  tenantId: z.string().min(1, "Please select your healthcare facility"),
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  otherNames: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["MALE", "FEMALE", "OTHER", "UNDISCLOSED"], {
    error: "Select a gender",
  }),
  phone: z.string().trim().min(5, "Valid phone number is required"),
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  stateProvince: z.string().trim().optional(),
  country: z.string().trim().optional(),
  bloodGroup: z.string().trim().optional(),
  genotype: z.string().trim().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type PatientLoginFormValues = z.infer<typeof patientLoginSchema>;
export type PatientRegisterFormValues = z.infer<typeof patientRegisterSchema>;
