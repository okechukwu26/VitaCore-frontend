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
  dateOfBirth: string;
  sex: "MALE" | "FEMALE" | "INTERSEX" | "UNKNOWN";
  gender: "MALE" | "FEMALE" | "OTHER" | "UNKNOWN";
  maritalStatus: string;
  bloodGroup: string;
  genotype: string;
  email: string;
  phone: string;
  address: string;
  country: string;
  stateProvince: string;
  city: string;
  postalCode: string;
  nationality: string;
  language: string;
  religion: string;
  patientImage: string;
  primaryLocationId: string;
}

export const initialNewPatientForm: NewPatientForm = {
  firstName: "",
  lastName: "",
  otherNames: "",
  dateOfBirth: "",
  sex: "UNKNOWN",
  gender: "UNKNOWN",
  maritalStatus: "",
  bloodGroup: "",
  genotype: "",
  email: "",
  phone: "",
  address: "",
  country: "",
  stateProvince: "",
  city: "",
  postalCode: "",
  nationality: "",
  language: "",
  religion: "",
  patientImage: "",
  primaryLocationId: "",
};

export const BLOOD_GROUPS = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];
export const GENOTYPES = ["AA", "AS", "SS", "AC"];
