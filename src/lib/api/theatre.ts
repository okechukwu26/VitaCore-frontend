import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface SurgerySchedule {
  id: string;
  patientName: string;
  mrn: string;
  procedure: string;
  theatreSuite: string;
  leadSurgeon: string;
  anesthetist: string;
  scheduledStart: string;
  estimatedDurationMinutes: number;
  status: "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "POSTPONED" | "CANCELLED";
  preOpClearance: "PENDING" | "CLEARED" | "FAILED";
  postOpNotes?: string;
}

export const TheatreApi = {
  async getSchedules(params?: { search?: string; status?: string }): Promise<SurgerySchedule[]> {
    try {
      const queryParams: Record<string, any> = {};
      if (params?.search) queryParams.search = params.search.trim();
      if (params?.status && params.status !== "ALL") queryParams.status = params.status;
      return await unwrapApiResponse<SurgerySchedule[]>(apiClient.get("/theatre/schedules", { params: queryParams }));
    } catch {
      return [];
    }
  },

  async bookSurgery(input: Partial<SurgerySchedule>): Promise<SurgerySchedule> {
    return unwrapApiResponse<SurgerySchedule>(apiClient.post("/theatre/schedules", input));
  },

  async updateSurgeryStatus(id: string, input: { status: string; postOpNotes?: string }): Promise<any> {
    return unwrapApiResponse<any>(apiClient.patch(`/theatre/schedules/${id}/status`, input));
  },
};
