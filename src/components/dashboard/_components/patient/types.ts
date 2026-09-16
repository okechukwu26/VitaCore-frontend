export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  otherNames?: string;
  medicalRecordNo: string;
  gender?: "MALE" | "FEMALE" | "OTHER" | string;
  dateOfBirth?: string;
  bloodGroup?: string;
  genotype?: string;
  phone?: string;
  email?: string;
  status?: string;
}

export type GenderFilter = "ALL" | "MALE" | "FEMALE";

export interface NewPatientForm {
  firstName: string;
  lastName: string;
  otherNames: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  bloodGroup: string;
  genotype: string;
  address: string;
  primaryLocationId: string;
}

export const initialNewPatientForm: NewPatientForm = {
  firstName: "",
  lastName: "",
  otherNames: "",
  email: "",
  phone: "",
  gender: "FEMALE",
  dateOfBirth: "",
  bloodGroup: "O+",
  genotype: "AA",
  address: "",
  primaryLocationId: "",
};

export const BLOOD_GROUPS = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];
export const GENOTYPES = ["AA", "AS", "SS", "AC"];
