import { Location } from "./location";

export interface PortalPatientSummary {
  id?: string;
  medicalRecordNo?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  stateProvince?: string | null;
  primaryLocation?: Location | null;
}

export interface PatientPortalAccount {
  id: string;
  status: PatientAccountStatus;
  email: string
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string | null;
  patient: PortalPatientSummary;
}

export type PatientAccountStatus =
  | "PENDING"
  | "ACTIVE"
  | "LOCKED"
  | "SUSPENDED"
  | "DISABLED";
