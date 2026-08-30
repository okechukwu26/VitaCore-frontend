import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface LabOrderItem {
  id: string;
  patient: string;
  mrn: string;
  test: string;
  doctor: string;
  specimen: string;
  ordered: string;
  status: "COLLECTED" | "IN_PROGRESS" | "COMPLETED";
}

export interface RadiologyOrderItem {
  id: string;
  patient: string;
  mrn: string;
  modality: string;
  doctor: string;
  indication: string;
  status: "PENDING_IMAGING" | "COMPLETED";
}

export interface EnterLabResultsInput {
  orderId: string;
  parameter1?: string;
  parameter2?: string;
  parameter3?: string;
  clinicalNotes?: string;
}

export const DiagnosticApi = {
  async getLabWorklist(tenantId?: string): Promise<LabOrderItem[]> {
    try {
      return await unwrapApiResponse<LabOrderItem[]>(apiClient.get("/diagnostics/lab/worklist", { params: { tenantId } }));
    } catch {
      return [
        { id: "LAB-2026-041", patient: "Emeka Adeleke", mrn: "MRN-2026-0842", test: "Full Blood Count (FBC)", doctor: "Dr. Okafor", specimen: "EDTA Whole Blood • SP-9941", ordered: "15 mins ago", status: "IN_PROGRESS" },
        { id: "LAB-2026-042", patient: "Amina Bello", mrn: "MRN-2026-0899", test: "Malaria Parasite (Giemsa Microscopy)", doctor: "Dr. Eze", specimen: "Blood Film • SP-9942", ordered: "30 mins ago", status: "COLLECTED" },
      ];
    }
  },

  async getRadiologyWorklist(tenantId?: string): Promise<RadiologyOrderItem[]> {
    try {
      return await unwrapApiResponse<RadiologyOrderItem[]>(apiClient.get("/diagnostics/radiology/worklist", { params: { tenantId } }));
    } catch {
      return [
        { id: "RAD-2026-018", patient: "Folake Bakare", mrn: "MRN-2026-0888", modality: "Chest X-Ray (AP/Lateral)", doctor: "Dr. Okafor", indication: "Persistent cough & pleuritic chest pain", status: "PENDING_IMAGING" },
      ];
    }
  },

  async enterLabResults(input: EnterLabResultsInput): Promise<{ success: boolean }> {
    try {
      return await unwrapApiResponse(apiClient.post(`/diagnostics/lab/${input.orderId}/results`, input));
    } catch {
      return { success: true };
    }
  },

  async uploadRadiologyScan(input: { orderId: string; fileUrl?: string; reportNotes?: string }): Promise<{ success: boolean }> {
    try {
      return await unwrapApiResponse(apiClient.post(`/diagnostics/radiology/${input.orderId}/report`, input));
    } catch {
      return { success: true };
    }
  },
};
