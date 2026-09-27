import type { GenderFilter, Patient } from "./types";
// _components/patient/utils.ts
import type { PatientRecord } from "@/lib/api/patient";

export const calculateAge = (dateOfBirth: string): number => {
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};

export const getInitials = (patient: PatientRecord): string => {
  return `${patient.firstName?.[0] ?? ""}${patient.lastName?.[0] ?? ""}`.toUpperCase();
};

export const getFullName = (patient: PatientRecord): string => {
  return [patient.firstName, patient.otherNames, patient.lastName]
    .filter(Boolean)
    .join(" ");
};

export const getLocationLabel = (patient: PatientRecord): string => {
  const parts = [
    patient.primaryLocation?.city?.name,
    patient.primaryLocation?.state?.name,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
};

export const getRegisteredByLabel = (patient: PatientRecord): string => {
  const user = patient.registeredByMembership?.user;
  if (!user) return "—";
  return `${user.firstName} ${user.lastName}`;
};

export const statusBadgeVariant = (
  status: string,
): "default" | "secondary" | "destructive" | "outline" => {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return "default";
    case "INACTIVE":
      return "secondary";
    case "DECEASED":
    case "SUSPENDED":
      return "destructive";
    case "TRANSFERRED_OUT":
      return "secondary";
    default:
      return "outline";
  }
};

export const isTransferredOut = (patient: PatientRecord): boolean =>
  patient.status === "TRANSFERRED_OUT";

export function filterPatients(
  patients: Patient[],
  searchQuery: string,
  filterGender: GenderFilter,
): Patient[] {
  const query = searchQuery.toLowerCase();

  return patients.filter((p) => {
    const matchesSearch =
      p.firstName.toLowerCase().includes(query) ||
      p.lastName.toLowerCase().includes(query) ||
      p.medicalRecordNo.toLowerCase().includes(query) ||
      (p.phone ? p.phone.includes(searchQuery) : false);

    const matchesGender =
      filterGender === "ALL" ||
      (p.gender ? p.gender.toUpperCase() === filterGender : false);

    return matchesSearch && matchesGender;
  });
}
