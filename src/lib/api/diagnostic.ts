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
    return unwrapApiResponse<LabOrderItem[]>(
      apiClient.get("/diagnostics/lab/worklist", { params: { tenantId } }),
    );
  },

  async getRadiologyWorklist(tenantId?: string): Promise<RadiologyOrderItem[]> {
    return unwrapApiResponse<RadiologyOrderItem[]>(
      apiClient.get("/diagnostics/radiology/worklist", { params: { tenantId } }),
    );
  },

  async enterLabResults(input: EnterLabResultsInput): Promise<{ success: boolean }> {
    return unwrapApiResponse(apiClient.post(`/diagnostics/lab/${input.orderId}/results`, input));
  },

  async uploadRadiologyScan(input: { orderId: string; fileUrl?: string; reportNotes?: string }): Promise<{ success: boolean }> {
    return unwrapApiResponse(apiClient.post(`/diagnostics/radiology/${input.orderId}/report`, input));
  },
};
