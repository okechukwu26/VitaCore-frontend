import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface AttendanceRecord {
  id: string;
  staffName: string;
  role: string;
  department: string;
  date?: string;
  clockIn?: string | null;
  clockOut?: string | null;
  clockInTime?: string | null;
  clockOutTime?: string | null;
  status: "PRESENT" | "LATE" | "ABSENT" | "ON_LEAVE";
  location?: string;
}

export interface LeaveRequest {
  id: string;
  staffName: string;
  role: string;
  department?: string;
  leaveType: "ANNUAL" | "SICK" | "MATERNITY" | "PATERNITY" | "CASUAL" | "STUDY";
  startDate: string;
  endDate: string;
  durationDays?: number;
  daysCount: number;
  reason: string;
  status: "PENDING" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
  appliedAt: string;
}

export const AttendanceApi = {
  async getTodayAttendance(): Promise<AttendanceRecord[]> {
    try {
      return await unwrapApiResponse<AttendanceRecord[]>(apiClient.get("/attendance/today"));
    } catch {
      return [];
    }
  },

  async clockIn(staffId: string): Promise<any> {
    return unwrapApiResponse<any>(apiClient.post("/attendance/clock-in", { staffId }));
  },

  async clockOut(staffId: string): Promise<any> {
    return unwrapApiResponse<any>(apiClient.post("/attendance/clock-out", { staffId }));
  },

  async getLeaveRequests(): Promise<LeaveRequest[]> {
    try {
      return await unwrapApiResponse<LeaveRequest[]>(apiClient.get("/attendance/leave"));
    } catch {
      return [];
    }
  },

  async applyLeave(input: Partial<LeaveRequest>): Promise<LeaveRequest> {
    return unwrapApiResponse<LeaveRequest>(apiClient.post("/attendance/leave", input));
  },

  async updateLeaveStatus(id: string, status: string): Promise<any> {
    return unwrapApiResponse<any>(apiClient.patch(`/attendance/leave/${id}/status`, { status }));
  },
};
