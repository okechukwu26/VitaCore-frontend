export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export interface AppointmentPatient {
  id: string;
  firstName: string;
  lastName: string;
  otherNames?: string;
  medicalRecordNo: string;
  phone?: string;
  email?: string;
  gender?: string;
  dateOfBirth?: string;
}

export interface AppointmentLocation {
  id: string;
  name: string;
  address?: string;
  city?: string;
  state?: string;
}

export interface AppointmentDepartment {
  id: string;
  name: string;
  code?: string;
}

export interface AppointmentClinician {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
}

export interface Appointment {
  id: string;
  tenantId?: string;
  patientId: string;
  patient?: AppointmentPatient;
  locationId: string;
  location?: AppointmentLocation;
  departmentId?: string;
  department?: AppointmentDepartment;
  clinicianId: string;
  clinician?: AppointmentClinician;
  status: AppointmentStatus;
  reason?: string;
  scheduledAt: string;
  durationMinutes: number;
  notes?: string;
  queueNumber?: number | string;
  checkInAt?: string;
  checkOutAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AppointmentQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  locationId?: string;
  departmentId?: string;
  clinicianId?: string;
  fromDate?: string;
  toDate?: string;
}

export interface BookAppointmentInput {
  patientId: string;
  locationId: string;
  departmentId?: string;
  clinicianId?: string;
  reason?: string;
  scheduledAt: string;
  durationMinutes?: number;
  notes?: string;
}

export interface WalkInQueueInput {
  patientId: string;
  locationId: string;
  departmentId?: string;
  clinicianId?: string;
  reason?: string;
}

export interface RescheduleAppointmentInput {
  scheduledAt: string;
  durationMinutes?: number;
}

export interface AppointmentChangeRequest {
  id: string;
  appointmentId: string;
  proposedBy: "PATIENT" | "CLINICIAN";
  proposedAt: string;
  durationMinutes: number;
  message?: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
}
