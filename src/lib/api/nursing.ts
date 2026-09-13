import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface NursingCarePlan {
  id: string;
  patientName: string;
  mrn: string;
  ward: string;
  nursingDiagnosis: string;
  goals: string;
  interventions: string[];
  evaluatedStatus: "ACTIVE" | "IN_PROGRESS" | "RESOLVED" | "REVISED";
  assignedNurse: string;
  targetDate: string;
}

export interface MedicationAdministrationRecord {
  id: string;
  patientName: string;
  mrn: string;
  medication: string;
  scheduledTime: string;
  status: "PENDING" | "GIVEN" | "MISSED" | "REFUSED";
  administeredBy?: string;
  notes?: string;
}

export const NursingApi = {
  async getCarePlans(): Promise<NursingCarePlan[]> {
    try {
      return await unwrapApiResponse<NursingCarePlan[]>(apiClient.get("/nursing/care-plans"));
    } catch {
      return [];
    }
  },

  async createCarePlan(input: Partial<NursingCarePlan>): Promise<NursingCarePlan> {
    return unwrapApiResponse<NursingCarePlan>(apiClient.post("/nursing/care-plans", input));
  },

  async getMar(): Promise<MedicationAdministrationRecord[]> {
    try {
      return await unwrapApiResponse<MedicationAdministrationRecord[]>(apiClient.get("/nursing/mar"));
    } catch {
      return [];
    }
  },

  async recordMedicationAdministration(input: { marId: string; notes?: string }): Promise<any> {
    return unwrapApiResponse<any>(apiClient.post("/nursing/mar/administer", input));
  },
};
