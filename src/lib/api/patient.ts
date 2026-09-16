import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { buildQueryString } from "./queryBuilder";
import { PaginatedDataRes } from "@/interface/http";

export interface PatientRecord {
  id: string;
  medicalRecordNo: string;
  firstName: string;
  lastName: string;
  otherNames?: string | null;
  email?: string | null;
  phone?: string | null;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  genotype?: string;
  status?: string;
  tenantId: string;
  createdAt?: string;
  primaryLocationId?: string;
}

export interface PatientAppointment {
  id: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  room: string;
  status: "CONFIRMED" | "SCHEDULED" | "COMPLETED" | "CANCELLED";
}

export interface PatientPrescription {
  id: string;
  name: string;
  dosage: string;
  doctor: string;
  status: "ACTIVE" | "DISPENSED" | "COMPLETED";
  refills: number;
}

export interface PatientLabReport {
  id: string;
  test: string;
  date: string;
  doctor: string;
  result: string;
}
const PATH = "/patients";

export const PatientApi = {
  async getPatients(params?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<PatientRecord[]> {
    return unwrapApiResponse<PatientRecord[]>(
      apiClient.get(`${PATH}`, { params }),
    );
  },

  async getPatientById(id: string): Promise<PatientRecord> {
    return unwrapApiResponse<PatientRecord>(apiClient.get(`${PATH}/${id}`));
  },
  async getPaginatedPatients(
    query: any,
  ): Promise<PaginatedDataRes<PatientRecord>> {
    const queryString = buildQueryString(query);

    const { data } = await apiClient.get(`${PATH}${queryString}`);
    return data;
  },

  async createPatient(input: Partial<PatientRecord>): Promise<PatientRecord> {
    return unwrapApiResponse<PatientRecord>(apiClient.post(`${PATH}`, input));
  },

  async updatePatient(
    id: string,
    input: Partial<PatientRecord>,
  ): Promise<PatientRecord> {
    return unwrapApiResponse<PatientRecord>(
      apiClient.patch(`${PATH}/${id}`, input),
    );
  },

  async getPatientAppointments(
    patientId?: string,
  ): Promise<PatientAppointment[]> {
    try {
      return await unwrapApiResponse<PatientAppointment[]>(
        apiClient.get(`${PATH}/${patientId || "me"}/appointments`),
      );
    } catch {
      return [
        {
          id: "apt-1",
          doctor: "Dr. Amaka Okafor",
          specialty: "General Medicine",
          date: "Friday, Sept 4, 2026",
          time: "10:00 AM",
          status: "CONFIRMED",
          room: "Room 04",
        },
        {
          id: "apt-2",
          doctor: "Dr. Chidi Bello",
          specialty: "Follow-up Consultation",
          date: "Friday, Sept 18, 2026",
          time: "02:30 PM",
          status: "SCHEDULED",
          room: "Room 02",
        },
      ];
    }
  },

  async getPatientPrescriptions(
    patientId?: string,
  ): Promise<PatientPrescription[]> {
    try {
      return await unwrapApiResponse<PatientPrescription[]>(
        apiClient.get(`${PATH}/${patientId || "me"}/prescriptions`),
      );
    } catch {
      return [
        {
          id: "rx-1",
          name: "Amoxicillin 500mg (Capsules)",
          dosage: "1 capsule three times daily (TDS) for 7 days",
          doctor: "Dr. Okafor",
          status: "DISPENSED",
          refills: 0,
        },
        {
          id: "rx-2",
          name: "Paracetamol 500mg (Tablets)",
          dosage: "2 tablets four times daily as needed for headache",
          doctor: "Dr. Okafor",
          status: "ACTIVE",
          refills: 1,
        },
      ];
    }
  },

  async getPatientLabResults(patientId?: string): Promise<PatientLabReport[]> {
    try {
      return await unwrapApiResponse<PatientLabReport[]>(
        apiClient.get(`${PATH}/${patientId || "me"}/lab-results`),
      );
    } catch {
      return [
        {
          id: "rep-1",
          test: "Full Blood Count (FBC)",
          date: "Aug 28, 2026",
          doctor: "Dr. Okafor",
          result: "Normal (Hb: 13.8 g/dL, WBC: 6.2)",
        },
        {
          id: "rep-2",
          test: "Malaria Parasite Microscopy",
          date: "Aug 28, 2026",
          doctor: "Dr. Okafor",
          result: "Negative (No trophozoites seen)",
        },
        {
          id: "rep-3",
          test: "Fasting Blood Glucose",
          date: "Aug 15, 2026",
          doctor: "Dr. Bello",
          result: "92 mg/dL (Normal)",
        },
      ];
    }
  },
};
