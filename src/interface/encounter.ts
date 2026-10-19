export type EncounterType =
  | "OUTPATIENT"
  | "INPATIENT"
  | "EMERGENCY"
  | "FOLLOW_UP"
  | "TELEMEDICINE";

export type EncounterStatus = "OPEN" | "CLOSED";

export interface VitalSignRecord {
  id?: string;
  encounterId?: string;
  patientId?: string;
  recordedAt?: string;
  temperature?: number;
  pulse?: number;
  respiration?: number;
  systolic?: number;
  diastolic?: number;
  spo2?: number;
  weightKg?: number;
  heightCm?: number;
  bmi?: number;
  notes?: string;

  // Compatibility aliases
  heartRate?: number;
  systolicBp?: number;
  diastolicBp?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
}

export interface DiagnosisRecord {
  id?: string;
  encounterId?: string;
  patientId?: string;
  code?: string | null;
  name: string;
  notes?: string | null;
  isPrimary?: boolean;
  type?: "PROVISIONAL" | "FINAL";
  diagnosedAt?: string;

  // Compatibility aliases
  diagnosisCode?: string;
  diagnosisName?: string;
}

export interface EncounterPatient {
  id: string;
  firstName: string;
  lastName: string;
  medicalRecordNo: string;
  dateOfBirth?: string;
  gender?: string;
  phone?: string;
  email?: string;
}

export interface Encounter {
  id: string;
  tenantId: string;
  patientId: string;
  appointmentId?: string | null;
  locationId?: string;
  departmentId?: string | null;
  clinicianId?: string | null;
  type: EncounterType;
  status: EncounterStatus;
  chiefComplaint?: string | null;
  history?: string | null;
  examinationNotes?: string | null;
  assessment?: string | null;
  plan?: string | null;
  followUpDate?: string | null;
  startedAt: string;
  endedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;

  patient?: EncounterPatient | null;
  location?: { id: string; name: string } | null;
  department?: { id: string; name: string } | null;
  clinician?: EncounterClinician | null;
  appointment?: any | null;
  vitalSigns?: VitalSignRecord[];
  diagnoses?: DiagnosisRecord[];
}

export interface EncounterClinician {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface GetEncountersQuery {
  page?: number;
  limit?: number;
  locationId?: string;
  departmentId?: string;
  clinicianId?: string;
  status?: EncounterStatus | "ALL";
  type?: EncounterType | "ALL";
  search?: string;
}

export interface EncountersListResponse {
  items: Encounter[];
  total: number;
  totalPages: number;
}

export interface StartEncounterInput {
  patientId: string;
  appointmentId?: string;
  locationId: string;
  departmentId?: string;
  clinicianId?: string;
  type?: EncounterType;
  chiefComplaint?: string;
}

export interface UpdateEncounterNotesInput {
  chiefComplaint?: string;
  history?: string;
  examinationNotes?: string;
  assessment?: string;
  plan?: string;
  followUpDate?: string;
}

export interface RecordEncounterVitalsInput {
  patientId?: string;
  temperature?: number;
  pulse?: number;
  respiration?: number;
  systolic?: number;
  diastolic?: number;
  spo2?: number;
  weightKg?: number;
  heightCm?: number;
  notes?: string;

  // Compatibility aliases
  heartRate?: number;
  systolicBp?: number;
  diastolicBp?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
}

export interface RecordEncounterDiagnosisInput {
  name: string;
  code?: string;
  notes?: string;
  isPrimary?: boolean;
  type?: "PROVISIONAL" | "FINAL";

  // Compatibility aliases
  diagnosisName?: string;
  diagnosisCode?: string;
}
