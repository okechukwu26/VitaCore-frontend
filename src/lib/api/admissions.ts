import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface Admission {
  id: string;
  patientId: string;
  patient?: {
    id: string;
    firstName: string;
    lastName: string;
    medicalRecordNo: string;
    gender?: string;
    dateOfBirth?: string;
  };
  bedId: string;
  bed?: {
    id: string;
    code: string;
    name?: string;
    room?: {
      id: string;
      code: string;
      ward?: {
        id: string;
        name: string;
      };
    };
  };
  encounterId?: string;
  admittingDoctorId?: string;
  admittingDoctor?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  admittedAt: string;
  dischargedAt?: string;
  status: "ADMITTED" | "DISCHARGED" | "TRANSFERRED" | "CANCELLED";
  admittingDiagnosis: string;
  dischargeNotes?: string;
  estimatedStayDays?: number;
}

export interface AdmitPatientInput {
  patientId: string;
  bedId: string;
  admittingDiagnosis: string;
  encounterId?: string;
  admittingDoctorId?: string;
  estimatedStayDays?: number;
}

export interface DischargePatientInput {
  admissionId: string;
  dischargeNotes?: string;
}

export interface TransferAdmissionInput {
  admissionId: string;
  newBedId: string;
  reason?: string;
}

export const AdmissionsApi = {
  async getAdmissions(params?: { status?: string; patientId?: string; page?: number; limit?: number }): Promise<Admission[]> {
    try {
      const res = await unwrapApiResponse<any>(apiClient.get("/admissions", { params }));
      return Array.isArray(res) ? res : res.data || [];
    } catch {
      return [];
    }
  },

  async getActiveAdmissions(): Promise<Admission[]> {
    try {
      return await unwrapApiResponse<Admission[]>(apiClient.get("/admissions/active"));
    } catch {
      return [];
    }
  },

  async getAdmissionById(id: string): Promise<Admission> {
    return unwrapApiResponse<Admission>(apiClient.get(`/admissions/${id}`));
  },

  async admitPatient(input: AdmitPatientInput): Promise<Admission> {
    return unwrapApiResponse<Admission>(apiClient.post("/admissions", input));
  },

  async dischargePatient(input: DischargePatientInput): Promise<Admission> {
    return unwrapApiResponse<Admission>(apiClient.post(`/admissions/${input.admissionId}/discharge`, { dischargeNotes: input.dischargeNotes }));
  },

  async transferAdmission(input: TransferAdmissionInput): Promise<Admission> {
    return unwrapApiResponse<Admission>(apiClient.post(`/admissions/${input.admissionId}/transfer`, { newBedId: input.newBedId, reason: input.reason }));
  },
};
