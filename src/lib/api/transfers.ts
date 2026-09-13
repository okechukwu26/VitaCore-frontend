import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface PatientTransfer {
  id: string;
  patientName: string;
  patientId?: string;
  mrn: string;
  sourceFacility: string;
  destinationFacility: string;
  transferReason: string;
  transportMode: string;
  urgency: "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";
  status: "PENDING" | "IN_TRANSIT" | "COMPLETED" | "CANCELLED";
  accompanyingNurse?: string;
  receivingDoctor?: string;
  transferDate: string;
}

export const TransfersApi = {
  async getTransfers(): Promise<PatientTransfer[]> {
    try {
      return await unwrapApiResponse<PatientTransfer[]>(apiClient.get("/transfers"));
    } catch {
      return [];
    }
  },

  async createTransfer(input: Partial<PatientTransfer>): Promise<PatientTransfer> {
    return unwrapApiResponse<PatientTransfer>(apiClient.post("/transfers", input));
  },

  async updateStatus(id: string, status: string): Promise<{ id: string; status: string }> {
    return unwrapApiResponse<{ id: string; status: string }>(apiClient.patch(`/transfers/${id}/status`, { status }));
  },
};
