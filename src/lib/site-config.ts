import { env } from "@/lib/env";

export const siteConfig = {
  name: "VitalCore",
  tagline: "Modern healthcare operations for every clinic and hospital",
  description:
    "VitalCore is a multi-tenant healthcare SaaS platform for patient records, appointments, billing, pharmacy, laboratory, radiology, and inventory — built for clinics and hospitals that need secure, scalable operations.",
  url: env.siteUrl,
  contactEmail: "hello@vitalcore.app",
  twitterHandle: "@vitalcore",
} as const;

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Plans", href: "/plans" },
  { label: "Features", href: "/#features" },
] as const;

export const planTiers = [
  {
    tier: "BASIC",
    name: "Basic",
    description: "Essential tools for small clinics getting started.",
    highlights: ["Patient records", "Appointments", "Queue management"],
  },
  {
    tier: "STANDARD",
    name: "Standard",
    description: "Operational workflows for growing practices.",
    highlights: ["EMR & billing", "Inventory", "Multi-staff access"],
  },
  {
    tier: "PROFESSIONAL",
    name: "Professional",
    description: "Advanced care delivery across departments.",
    highlights: ["Laboratory", "Radiology", "Advanced reports"],
  },
  {
    tier: "ENTERPRISE",
    name: "Enterprise",
    description: "Multi-location hospitals with custom needs.",
    highlights: ["Multi-location", "API access", "Priority support"],
  },
] as const;

export const platformFeatures = [
  {
    title: "Patient & EMR",
    description:
      "Centralized patient profiles, encounters, diagnoses, prescriptions, and vital signs — tenant-isolated and audit-ready.",
    icon: "stethoscope" as const,
  },
  {
    title: "Appointments & Queue",
    description:
      "Schedule visits, manage waiting rooms, and keep front-desk flow predictable across locations.",
    icon: "calendar" as const,
  },
  {
    title: "Pharmacy & Inventory",
    description:
      "Track medications, dispensing, stock movements, and inventory limits per subscription plan.",
    icon: "pill" as const,
  },
  {
    title: "Lab & Radiology",
    description:
      "Order catalogs, lab workflows, and radiology requests integrated into the clinical record.",
    icon: "microscope" as const,
  },
  {
    title: "Billing & Subscriptions",
    description:
      "Invoices, payments, and plan-based entitlements with support for global currencies.",
    icon: "credit-card" as const,
  },
  {
    title: "Multi-tenant by design",
    description:
      "Each organization gets isolated data, roles, departments, locations, and configurable settings.",
    icon: "building" as const,
  },
] as const;
