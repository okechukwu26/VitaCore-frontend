import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface StaffShift {
  id: string;
  staffId?: string;
  staffName: string;
  role: string;
  department: string;
  shiftDate: string;
  shiftType: "MORNING" | "AFTERNOON" | "NIGHT" | "ON_CALL";
  startTime: string;
  endTime: string;
  wardOrLocation: string;
  status: "SCHEDULED" | "CONFIRMED" | "SWAP_REQUESTED" | "COMPLETED" | "ABSENT" | "SWAPPED";
}

export const RotaApi = {
  async getShifts(): Promise<StaffShift[]> {
    try {
      return await unwrapApiResponse<StaffShift[]>(apiClient.get("/rota/shifts"));
    } catch {
      return [];
    }
  },

  async scheduleShift(input: Partial<StaffShift>): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(apiClient.post("/rota/shifts", input));
  },

  async deleteShift(id: string): Promise<void> {
    return unwrapApiResponse<void>(apiClient.delete(`/rota/shifts/${id}`));
  },
};
