import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface NursingCarePlan {
  id: string;
  tenantId?: string;
  patientId?: string;
  admissionId?: string;
  patientName: string;
  mrn: string;
  ward: string;
  nursingDiagnosis: string;
  goals: string;
  interventions: string[];
  evaluation?: string;
  evaluatedStatus: "ACTIVE" | "IN_PROGRESS" | "RESOLVED" | "REVISED";
  assignedNurse: string;
  reviewDate?: string;
  targetDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MedicationAdministrationRecord {
  id: string;
  tenantId?: string;
  patientId?: string;
  prescriptionItemId?: string;
  patientName: string;
  mrn: string;
  bed?: string;
  medication: string;
  dosage?: string;
  route?: string;
  frequency?: string;
  scheduledTime: string;
  status: "PENDING" | "DUE" | "GIVEN" | "MISSED" | "REFUSED";
  administeredBy?: string;
  administeredAt?: string;
  notes?: string;
}

export const NursingApi = {
  async getCarePlans(params?: { search?: string }): Promise<NursingCarePlan[]> {
    try {
      const queryParams: Record<string, any> = {};
      if (params?.search) queryParams.search = params.search.trim();
      const res = await unwrapApiResponse<any>(apiClient.get("/nursing/care-plans", { params: queryParams }));
      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.result)) return res.result;
      if (Array.isArray(res?.data)) return res.data;
      return [];
    } catch {
      return [];
    }
  },

  async createCarePlan(input: Partial<NursingCarePlan>): Promise<NursingCarePlan> {
    return unwrapApiResponse<NursingCarePlan>(apiClient.post("/nursing/care-plans", input));
  },

  async updateCarePlan(id: string, input: Partial<NursingCarePlan>): Promise<NursingCarePlan> {
    return unwrapApiResponse<NursingCarePlan>(apiClient.patch(`/nursing/care-plans/${id}`, input));
  },

  async getMar(params?: { search?: string }): Promise<MedicationAdministrationRecord[]> {
    try {
      const queryParams: Record<string, any> = {};
      if (params?.search) queryParams.search = params.search.trim();
      const res = await unwrapApiResponse<any>(apiClient.get("/nursing/mar", { params: queryParams }));
      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.result)) return res.result;
      if (Array.isArray(res?.data)) return res.data;
      return [];
    } catch {
      return [];
    }
  },

  async recordMedicationAdministration(input: { marId: string; notes?: string }): Promise<any> {
    return unwrapApiResponse<any>(apiClient.post("/nursing/mar/administer", input));
  },

  async scheduleMedication(input: Partial<MedicationAdministrationRecord>): Promise<MedicationAdministrationRecord> {
    return unwrapApiResponse<MedicationAdministrationRecord>(apiClient.post("/nursing/mar/schedule", input));
  },
};
