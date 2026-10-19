// src/lib/api/attendance.ts
import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { ShiftType } from "./rota";

export type AttendanceStatus =
  | "CLOCKED_IN"
  | "ON_BREAK"
  | "CLOCKED_OUT"
  | "AUTO_CLOCKED_OUT";

export interface AttendanceBreaks {
  id: string;
  attendanceId: string;
  startedAt: string;
  endedAt?: string | null;
  durationMinutes?: number | null;
  durationSeconds?: number | null;
  reason?: string | null;
}

export interface ShiftAttendance {
  id: string;
  shiftId?: string | null;
  userId: string;
  membershipId?: string | null;
  staffProfileId?: string | null;
  locationId?: string | null;
  departmentId?: string | null;
  timesheetId?: string | null;
  clockInTime: string;
  clockOutTime?: string | null;
  clockInMethod: "WEB" | "MOBILE" | "SYSTEM_AUTO" | "MANUAL" | "QR_CODE";
  clockOutMethod?:
    | "WEB"
    | "MOBILE"
    | "SYSTEM_AUTO"
    | "MANUAL"
    | "QR_CODE"
    | null;
  status: AttendanceStatus;
  activeKey?: string | null;
  isExtraShift: boolean;
  shiftDate: string;

  totalSeconds?: number | null;
  totalMinutes?: number | null;
  totalBreakSeconds?: number;
  totalBreakMinutes?: number;
  overtimeSeconds?: number;
  overtimeMinutes?: number | null;
  lateSeconds?: number;
  earlyDepartureSeconds?: number;

  breakStartedAt?: string | null;
  notes?: string | null;
  staffName?: string;
  staffEmail?: string;
  departmentName?: string;
  locationName?: string;
  shiftTemplateName?: string;
  shiftType?: ShiftType;
  shiftStartsAt?: string;
  shiftEndsAt?: string;
  eodReport?: any | null;
  breaks: AttendanceBreaks[];
}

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
  status: string;
  location?: string;
  breakStartedAt?: string | null;
  totalMinutes?: number | null;
  totalSeconds?: number | null;
  totalBreakMinutes?: number | null;
  totalBreakSeconds?: number | null;
  notes?: string | null;
  overtimeMinutes?: number | null;
  overtimeSeconds?: number | null;
  lateSeconds?: number | null;
  earlyDepartureSeconds?: number | null;
  clockInMethod?: string | null;
  clockOutMethod?: string | null;
  isExtraShift: boolean;
  breaks: AttendanceBreaks[];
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

export interface PaginatedAttendance {
  items: ShiftAttendance[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AttendanceFilterParams {
  userId?: string;
  shiftId?: string;
  membershipId?: string;
  departmentId?: string;
  locationId?: string;
  status?: AttendanceStatus;
  isExtraShift?: boolean;
  shiftDate?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ManualAdjustAttendancePayload {
  clockInTime?: string;
  clockOutTime?: string;
  totalBreakSeconds?: number;
  adjustmentReason: string;
  notes?: string;
}

export const AttendanceApi = {
  async getActiveAttendance(): Promise<ShiftAttendance | null> {
    return unwrapApiResponse<ShiftAttendance | null>(
      apiClient.get("/attendance/active"),
    );
  },

  async listAttendances(
    filter?: AttendanceFilterParams,
  ): Promise<PaginatedAttendance> {
    const params = new URLSearchParams();
    if (filter?.userId) params.set("userId", filter.userId);
    if (filter?.shiftId) params.set("shiftId", filter.shiftId);
    if (filter?.departmentId) params.set("departmentId", filter.departmentId);
    if (filter?.locationId) params.set("locationId", filter.locationId);
    if (filter?.status) params.set("status", filter.status);
    if (filter?.isExtraShift !== undefined)
      params.set("isExtraShift", String(filter.isExtraShift));
    if (filter?.shiftDate) params.set("shiftDate", filter.shiftDate);
    if (filter?.startDate) params.set("startDate", filter.startDate);
    if (filter?.endDate) params.set("endDate", filter.endDate);
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));

    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedAttendance>(
      apiClient.get(`/attendance${qs}`),
    );
  },

  async getMyAttendance(
    filter?: AttendanceFilterParams,
  ): Promise<PaginatedAttendance> {
    const params = new URLSearchParams();
    if (filter?.startDate) params.set("startDate", filter.startDate);
    if (filter?.endDate) params.set("endDate", filter.endDate);
    if (filter?.departmentId) params.set("departmentId", filter.departmentId);
    if (filter?.locationId) params.set("locationId", filter.locationId);
    if (filter?.status) params.set("status", filter.status);
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));

    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedAttendance>(
      apiClient.get(`/attendance/my-attendance${qs}`),
    );
  },

  async clockIn(
    input:
      | {
          shiftId?: string;
          shiftTemplateId?: string;
          locationId?: string;
          departmentId?: string;
          isExtraShift?: boolean;
          notes?: string;
        }
      | string,
  ): Promise<ShiftAttendance> {
    const payload = typeof input === "string" ? { staffId: input } : input;
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.post("/attendance/clock-in", payload),
    );
  },

  async clockOut(
    input?:
      | {
          attendanceId?: string;
          notes?: string;
        }
      | string,
  ): Promise<ShiftAttendance> {
    const payload =
      typeof input === "string" ? { staffId: input } : (input ?? {});
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.post("/attendance/clock-out", payload),
    );
  },

  async startBreak(
    attendanceId: string,
    reason?: string,
  ): Promise<ShiftAttendance> {
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.post(`/attendance/${attendanceId}/breaks/start`, {
        reason,
      }),
    );
  },

  async endBreak(attendanceId: string): Promise<ShiftAttendance> {
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.post(`/attendance/${attendanceId}/breaks/end`),
    );
  },

  async autoClockOut(): Promise<{
    autoClockedOutCount: number;
    attendanceIds: string[];
  }> {
    return unwrapApiResponse<{
      autoClockedOutCount: number;
      attendanceIds: string[];
    }>(apiClient.post("/attendance/auto-clock-out"));
  },

  async manualAdjust(
    id: string,
    payload: ManualAdjustAttendancePayload,
  ): Promise<ShiftAttendance> {
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.patch(`/attendance/${id}/adjust`, payload),
    );
  },

  async reopenAttendance(id: string): Promise<ShiftAttendance> {
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.post(`/attendance/${id}/reopen`),
    );
  },

  async getAttendanceById(id: string): Promise<ShiftAttendance> {
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.get(`/attendance/${id}`),
    );
  },

  // Operations compatibility
  async getTodayAttendance(): Promise<AttendanceRecord[]> {
    try {
      const res = await unwrapApiResponse<any>(
        apiClient.get("/attendance/active"),
      );
      return res ? [res] : [];
    } catch {
      return [];
    }
  },

  async getLeaveRequests(): Promise<LeaveRequest[]> {
    try {
      return await unwrapApiResponse<LeaveRequest[]>(
        apiClient.get("/attendance/leave"),
      );
    } catch {
      return [];
    }
  },

  async applyLeave(input: Partial<LeaveRequest>): Promise<LeaveRequest> {
    return unwrapApiResponse<LeaveRequest>(
      apiClient.post("/attendance/leave", input),
    );
  },

  async updateLeaveStatus(id: string, status: string): Promise<any> {
    return unwrapApiResponse<any>(
      apiClient.patch(`/attendance/leave/${id}/status`, { status }),
    );
  },

  async getSessionEvents(attendanceId: string): Promise<AttendanceEvent[]> {
    return unwrapApiResponse<AttendanceEvent[]>(
      apiClient.get(`/attendance/${attendanceId}/events`),
    );
  },
};

export type AttendanceEventType =
  | "CLOCK_IN"
  | "BREAK_START"
  | "BREAK_END"
  | "CLOCK_OUT"
  | "AUTO_CLOCK_OUT"
  | "ADJUSTMENT";

export interface AttendanceEvent {
  id: string;
  attendanceId: string;
  eventType: AttendanceEventType;
  timestamp: string;
  payload?: any;
  notes?: string | null;
  createdByUserId?: string | null;
  createdAt: string;
}
