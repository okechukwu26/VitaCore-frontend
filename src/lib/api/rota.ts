// src/lib/api/rota.ts
import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export type ShiftType = "MORNING" | "AFTERNOON" | "NIGHT" | "ON_CALL";

export type ShiftStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "SWAP_REQUESTED"
  | "COMPLETED"
  | "ABSENT"
  | "SWAPPED"
  | "CANCELLED";

export interface ShiftTemplate {
  id: string;
  tenantId: string;
  name: string;
  shiftType: ShiftType;
  startTime: string; // "08:00" - time specific
  endTime: string; // "16:00" - time specific
  color?: string;
  departmentId?: string | null;
  departmentName?: string;
  locationId?: string | null;
  locationName?: string;
  description?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ShiftTemplatePreset {
  name: string;
  shiftType: ShiftType;
  startTime: string;
  endTime: string;
  color: string;
  description: string;
}

export interface CreateShiftTemplatePayload {
  name: string;
  shiftType: ShiftType;
  startTime: string; // "08:00"
  endTime: string; // "16:00"
  color?: string;
  departmentId?: string | null;
  locationId?: string | null;
  description?: string | null;
  isActive?: boolean;
}

export interface UpdateShiftTemplatePayload {
  name?: string;
  shiftType?: ShiftType;
  startTime?: string;
  endTime?: string;
  color?: string;
  departmentId?: string | null;
  locationId?: string | null;
  description?: string | null;
  isActive?: boolean;
}

export interface StaffShift {
  id: string;
  tenantId: string;
  tenantCalendarId?: string;
  staffCalendarId?: string;
  shiftTemplateId?: string | null;
  shiftTemplateName?: string;
  shiftColor?: string;
  userId: string;
  membershipId?: string | null;
  staffProfileId?: string | null;
  assignedById?: string | null;
  swappedFromUserId?: string | null;
  departmentId?: string | null;
  locationId?: string | null;

  shiftType: ShiftType;
  status: ShiftStatus;

  shiftDate: string; // ISO string or YYYY-MM-DD (date specific)
  startTime: string; // HH:mm (time specific)
  endTime: string; // HH:mm (time specific)
  startsAt: string; // ISO DateTime (combined datetime)
  endsAt: string; // ISO DateTime (combined datetime)

  role?: string | null;
  wardOrLocation?: string | null;
  notes?: string | null;

  // Joined display attributes
  staffName?: string;
  staffEmail?: string;
  departmentName?: string;
  locationName?: string;
  assignedByName?: string;

  createdAt?: string;
  updatedAt?: string;
}

export type AttendanceStatus =
  | "CLOCKED_IN"
  | "CLOCKED_OUT"
  | "AUTO_CLOCKED_OUT"
  | "LATE"
  | "EARLY_DEPARTURE"
  | "MISSED";

export type IncidentSeverity = "NONE" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface ShiftAttendance {
  id: string;
  shiftId?: string | null;
  userId: string;
  membershipId?: string | null;
  staffProfileId?: string | null;
  locationId?: string | null;
  departmentId?: string | null;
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
  isExtraShift: boolean;
  shiftDate: string;
  totalMinutes?: number | null;
  overtimeMinutes?: number | null;
  breakStartedAt?: string | null;
  totalBreakMinutes?: number;
  notes?: string | null;
  staffName?: string;
  departmentName?: string;
  locationName?: string;
  shiftTemplateName?: string;
  shiftType?: ShiftType;
  shiftStartsAt?: string;
  shiftEndsAt?: string;
  eodReport?: ShiftEodReport | null;
}

export interface ShiftEodReport {
  id: string;
  attendanceId: string;
  shiftId?: string | null;
  shiftType: string;
  userId: string;
  summary: string;
  dutiesCompleted?: string | null;
  patientsAttendedCount: number;
  patientHighlights?: string | null;
  incidentsOccurred: boolean;
  incidentSeverity: IncidentSeverity;
  incidentDescription?: string | null;
  incidentActionTaken?: string | null;
  equipmentOrSupplyIssues?: string | null;
  pendingTasks?: string | null;
  handoverNotes?: string | null;
  isReviewed: boolean;
  supervisorFeedback?: string | null;
  authorName?: string;
  departmentName?: string;
  locationName?: string;
  shiftDate?: string;
  createdAt?: string;
}

export interface PaginatedEodReports {
  items: ShiftEodReport[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AttendanceFilterParams {
  userId?: string;
  shiftId?: string;
  startDate?: string;
  endDate?: string;
  status?: AttendanceStatus;
}

export interface CreateEodReportPayload {
  attendanceId: string;
  summary: string;
  dutiesCompleted?: string;
  patientsAttendedCount?: number;
  patientHighlights?: string;
  incidentsOccurred?: boolean;
  incidentSeverity?: IncidentSeverity;
  incidentDescription?: string;
  incidentActionTaken?: string;
  equipmentOrSupplyIssues?: string;
  pendingTasks?: string;
  handoverNotes?: string;
}

export interface ActiveStaff {
  userId: string;
  membershipId: string;
  staffProfileId?: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role: string;
  departmentId?: string | null;
  departmentName?: string | null;
  locationId?: string | null;
  locationName?: string | null;
  jobTitle?: string | null;
  specialty?: string | null;
}

export interface ShiftFilterParams {
  shiftTemplateId?: string;
  userId?: string;
  membershipId?: string;
  departmentId?: string;
  locationId?: string;
  shiftType?: ShiftType;
  status?: ShiftStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface ShiftTemplateFilterParams {
  departmentId?: string;
  locationId?: string;
  shiftType?: ShiftType;
  isActive?: boolean;
  search?: string;
}

export interface CreateShiftPayload {
  shiftTemplateId?: string | null;
  userId: string;
  membershipId?: string | null;
  staffProfileId?: string | null;
  departmentId?: string | null;
  locationId?: string | null;
  shiftType?: ShiftType;
  status?: ShiftStatus;
  shiftDate: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  role?: string | null;
  wardOrLocation?: string | null;
  notes?: string | null;
}

export interface AutoGenerateRotaPayload {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  departmentId?: string | null;
  locationId?: string | null;
  wardOrLocation?: string | null;
  shiftTemplateIds?: string[];
  shiftTypes?: ShiftType[];
  slotsPerShift?: {
    MORNING?: number;
    AFTERNOON?: number;
    NIGHT?: number;
    ON_CALL?: number;
  };
  staffUserIds?: string[];
  notifyStaff?: boolean;
}

export interface AutoGenerateRotaResult {
  totalShiftsCreated: number;
  dateRange: { start: string; end: string };
  shifts: StaffShift[];
  staffCount: number;
  shiftTypeBreakdown: Record<ShiftType, number>;
  unassignedSlots: number;
}

export interface ExtraShiftPayload {
  shiftTemplateId?: string;
  shiftDate: string;
  startTime?: string;
  endTime?: string;
  shiftType?: ShiftType;
  locationId?: string;
  departmentId?: string;
  wardOrLocation?: string;
  notes?: string;
  role?: string;
}

export const RotaApi = {
  // Shift Templates (Time-Specific Shifts)
  async listShiftTemplates(
    filter?: ShiftTemplateFilterParams,
  ): Promise<ShiftTemplate[]> {
    try {
      const params = new URLSearchParams();
      if (filter?.departmentId) params.set("departmentId", filter.departmentId);
      if (filter?.locationId) params.set("locationId", filter.locationId);
      if (filter?.shiftType) params.set("shiftType", filter.shiftType);
      if (filter?.isActive !== undefined)
        params.set("isActive", String(filter.isActive));
      if (filter?.search) params.set("search", filter.search);

      const qs = params.toString() ? `?${params.toString()}` : "";
      return await unwrapApiResponse<ShiftTemplate[]>(
        apiClient.get(`/rota/shift-templates${qs}`),
      );
    } catch {
      return [];
    }
  },

  async getPresetShiftTemplates(): Promise<ShiftTemplatePreset[]> {
    try {
      return await unwrapApiResponse<ShiftTemplatePreset[]>(
        apiClient.get("/rota/shift-templates/presets"),
      );
    } catch {
      return [];
    }
  },

  async getShiftTemplateById(id: string): Promise<ShiftTemplate> {
    return unwrapApiResponse<ShiftTemplate>(
      apiClient.get(`/rota/shift-templates/${id}`),
    );
  },

  async createShiftTemplate(
    input: CreateShiftTemplatePayload,
  ): Promise<ShiftTemplate> {
    return unwrapApiResponse<ShiftTemplate>(
      apiClient.post("/rota/shift-templates", input),
    );
  },

  async updateShiftTemplate(
    id: string,
    input: UpdateShiftTemplatePayload,
  ): Promise<ShiftTemplate> {
    return unwrapApiResponse<ShiftTemplate>(
      apiClient.patch(`/rota/shift-templates/${id}`, input),
    );
  },

  async deleteShiftTemplate(id: string): Promise<void> {
    return unwrapApiResponse<void>(
      apiClient.delete(`/rota/shift-templates/${id}`),
    );
  },

  // Rota Assignments (Date-Specific Staff Shifts)
  async getShifts(filter?: ShiftFilterParams): Promise<StaffShift[]> {
    try {
      const params = new URLSearchParams();
      if (filter?.shiftTemplateId)
        params.set("shiftTemplateId", filter.shiftTemplateId);
      if (filter?.userId) params.set("userId", filter.userId);
      if (filter?.membershipId) params.set("membershipId", filter.membershipId);
      if (filter?.departmentId) params.set("departmentId", filter.departmentId);
      if (filter?.locationId) params.set("locationId", filter.locationId);
      if (filter?.shiftType) params.set("shiftType", filter.shiftType);
      if (filter?.status) params.set("status", filter.status);
      if (filter?.startDate) params.set("startDate", filter.startDate);
      if (filter?.endDate) params.set("endDate", filter.endDate);
      if (filter?.search) params.set("search", filter.search);

      const qs = params.toString() ? `?${params.toString()}` : "";
      return await unwrapApiResponse<StaffShift[]>(
        apiClient.get(`/rota/shifts${qs}`),
      );
    } catch {
      return [];
    }
  },

  async getMyShifts(filter?: {
    startDate?: string;
    endDate?: string;
    status?: ShiftStatus;
  }): Promise<StaffShift[]> {
    try {
      const params = new URLSearchParams();
      if (filter?.startDate) params.set("startDate", filter.startDate);
      if (filter?.endDate) params.set("endDate", filter.endDate);
      if (filter?.status) params.set("status", filter.status);

      const qs = params.toString() ? `?${params.toString()}` : "";
      return await unwrapApiResponse<StaffShift[]>(
        apiClient.get(`/rota/my-shifts${qs}`),
      );
    } catch {
      return [];
    }
  },

  async getActiveStaff(
    departmentId?: string,
    locationId?: string,
  ): Promise<ActiveStaff[]> {
    try {
      const params = new URLSearchParams();
      if (departmentId) params.set("departmentId", departmentId);
      if (locationId) params.set("locationId", locationId);

      const qs = params.toString() ? `?${params.toString()}` : "";
      return await unwrapApiResponse<ActiveStaff[]>(
        apiClient.get(`/rota/staff${qs}`),
      );
    } catch {
      return [];
    }
  },

  async scheduleShift(input: CreateShiftPayload): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(apiClient.post("/rota/shifts", input));
  },

  async autoGenerateRota(
    input: AutoGenerateRotaPayload,
  ): Promise<AutoGenerateRotaResult> {
    return unwrapApiResponse<AutoGenerateRotaResult>(
      apiClient.post("/rota/generate", input),
    );
  },

  async updateShift(
    id: string,
    input: Partial<StaffShift>,
  ): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(
      apiClient.patch(`/rota/shifts/${id}`, input),
    );
  },

  async deleteShift(id: string): Promise<void> {
    return unwrapApiResponse<void>(apiClient.delete(`/rota/shifts/${id}`));
  },

  async notifyStaff(payload: {
    startDate?: string;
    endDate?: string;
    departmentId?: string;
    shiftIds?: string[];
  }): Promise<{ sentCount: number }> {
    return unwrapApiResponse<{ sentCount: number }>(
      apiClient.post("/rota/notify", payload),
    );
  },

  async getActiveAttendance(): Promise<ShiftAttendance | null> {
    return unwrapApiResponse<ShiftAttendance | null>(
      apiClient.get("/rota/attendance/active"),
    );
  },

  async listAttendances(
    filter?: AttendanceFilterParams,
  ): Promise<ShiftAttendance[]> {
    const params = new URLSearchParams();
    if (filter?.userId) params.set("userId", filter.userId);
    if (filter?.shiftId) params.set("shiftId", filter.shiftId);
    if (filter?.startDate) params.set("startDate", filter.startDate);
    if (filter?.endDate) params.set("endDate", filter.endDate);
    if (filter?.status) params.set("status", filter.status);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<ShiftAttendance[]>(
      apiClient.get(`/rota/attendance${qs}`),
    );
  },

  async clockIn(input: {
    shiftId?: string;
    isExtraShift?: boolean;
    notes?: string;
  }): Promise<ShiftAttendance> {
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.post("/rota/attendance/clock-in", input),
    );
  },

  async clockOut(input?: {
    attendanceId?: string;
    notes?: string;
  }): Promise<ShiftAttendance> {
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.post("/rota/attendance/clock-out", input ?? {}),
    );
  },

  async startBreak(
    attendanceId: string,
    reason?: string,
  ): Promise<ShiftAttendance> {
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.post(`/rota/attendance/${attendanceId}/breaks/start`, {
        reason,
      }),
    );
  },

  async endBreak(attendanceId: string): Promise<ShiftAttendance> {
    return unwrapApiResponse<ShiftAttendance>(
      apiClient.post(`/rota/attendance/${attendanceId}/breaks/end`),
    );
  },

  async createEodReport(
    input: CreateEodReportPayload,
  ): Promise<ShiftEodReport> {
    return unwrapApiResponse<ShiftEodReport>(
      apiClient.post("/rota/eod-reports", input),
    );
  },

  async listEodReports(filter?: {
    attendanceId?: string;
    userId?: string;
  }): Promise<ShiftEodReport[]> {
    const params = new URLSearchParams();
    if (filter?.attendanceId) params.set("attendanceId", filter.attendanceId);
    if (filter?.userId) params.set("userId", filter.userId);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<ShiftEodReport[]>(
      apiClient.get(`/rota/eod-reports${qs}`),
    );
  },

  async getMyEodReports(filter?: {
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedEodReports> {
    const params = new URLSearchParams();
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));
    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedEodReports>(
      apiClient.get(`/rota/my-eod-reports${qs}`),
    );
  },

  async getEodReportsPage(filter?: {
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedEodReports> {
    const params = new URLSearchParams();
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));
    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedEodReports>(
      apiClient.get(`/rota/eod-reports/page${qs}`),
    );
  },

  async getMyAttendance(filter?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ShiftAttendance[]> {
    const params = new URLSearchParams();
    if (filter?.startDate) params.set("startDate", filter.startDate);
    if (filter?.endDate) params.set("endDate", filter.endDate);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<ShiftAttendance[]>(
      apiClient.get(`/rota/my-attendance${qs}`),
    );
  },

  async getOpenShifts(
    filter?: Pick<
      ShiftFilterParams,
      "departmentId" | "locationId" | "shiftType" | "startDate" | "endDate"
    >,
  ): Promise<StaffShift[]> {
    const params = new URLSearchParams();
    if (filter?.departmentId) params.set("departmentId", filter.departmentId);
    if (filter?.locationId) params.set("locationId", filter.locationId);
    if (filter?.shiftType) params.set("shiftType", filter.shiftType);
    if (filter?.startDate) params.set("startDate", filter.startDate);
    if (filter?.endDate) params.set("endDate", filter.endDate);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<StaffShift[]>(
      apiClient.get(`/rota/shifts/open${qs}`),
    );
  },

  async claimOpenShift(id: string): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(
      apiClient.post(`/rota/shifts/${id}/claim`),
    );
  },

  async requestExtraShift(input: ExtraShiftPayload): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(
      apiClient.post("/rota/shifts/extra", input),
    );
  },
};
