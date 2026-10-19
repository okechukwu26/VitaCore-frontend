// src/lib/api/rota.ts
import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import {
  AttendanceBreaks,
  AttendanceFilterParams,
  AttendanceStatus,
  PaginatedAttendance,
  ShiftAttendance,
  AttendanceEvent,
  AttendanceEventType,
  AttendanceApi,
} from "./attendance";
import {
  CreateShiftPayload,
  ExtraShiftPayload,
  ShiftFilterParams,
  ShiftStatus,
  ShiftSwapRequest,
  StaffShift,
  SwapStatus,
  ShiftApi,
} from "./shift";
import {
  CreateEodReportPayload,
  EodReportFilterParams,
  EodReviewStatus,
  IncidentItem,
  IncidentSeverity,
  PaginatedEodReports,
  ShiftEodReport,
  UpdateEodReportPayload,
  CanSubmitEodResponse,
  EodApi,
} from "./eod";
import {
  PaginatedTimesheets,
  TimesheetFilterParams,
  TimesheetRecord,
  TimesheetStatus,
  TimesheetContainer,
  TimesheetEntry,
  TimesheetContainerStatus,
  TimesheetEntryStatus,
  StaffContainerSummary,
  TimesheetApi,
} from "./timesheet";

export type {
  AttendanceBreaks,
  AttendanceFilterParams,
  AttendanceStatus,
  PaginatedAttendance,
  ShiftAttendance,
  AttendanceEvent,
  AttendanceEventType,
  CreateShiftPayload,
  ExtraShiftPayload,
  ShiftFilterParams,
  ShiftStatus,
  ShiftSwapRequest,
  StaffShift,
  SwapStatus,
  CreateEodReportPayload,
  EodReportFilterParams,
  EodReviewStatus,
  IncidentItem,
  IncidentSeverity,
  PaginatedEodReports,
  ShiftEodReport,
  UpdateEodReportPayload,
  CanSubmitEodResponse,
  PaginatedTimesheets,
  TimesheetFilterParams,
  TimesheetRecord,
  TimesheetStatus,
  TimesheetContainer,
  TimesheetEntry,
  TimesheetContainerStatus,
  TimesheetEntryStatus,
  StaffContainerSummary,
};

export type ShiftType = "MORNING" | "AFTERNOON" | "NIGHT" | "ON_CALL";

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

export interface ShiftTemplateFilterParams {
  departmentId?: string;
  locationId?: string;
  shiftType?: ShiftType;
  isActive?: boolean;
  search?: string;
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

export const RotaApi = {
  // Shift Templates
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

  async seedStandardShiftTemplates(
    locationId: string,
    departmentId: string,
  ): Promise<ShiftTemplate[]> {
    return unwrapApiResponse<ShiftTemplate[]>(
      apiClient.post("/rota/shift-templates/seed-standard", {
        locationId,
        departmentId,
      }),
    );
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

  async autoGenerateRota(
    input: AutoGenerateRotaPayload,
  ): Promise<AutoGenerateRotaResult> {
    return unwrapApiResponse<AutoGenerateRotaResult>(
      apiClient.post("/rota/generate", input),
    );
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

  // Shifts (delegated to ShiftApi)
  getShifts: ShiftApi.getShifts,
  getMyShifts: ShiftApi.getMyShifts,
  getOpenShifts: ShiftApi.getOpenShifts,
  getShiftById: ShiftApi.getShiftById,
  scheduleShift: ShiftApi.scheduleShift,
  requestExtraShift: ShiftApi.requestExtraShift,
  claimOpenShift: ShiftApi.claimOpenShift,
  updateShift: ShiftApi.updateShift,
  deleteShift: ShiftApi.deleteShift,
  getSwapRequests: ShiftApi.getSwapRequests,
  requestShiftSwap: ShiftApi.requestShiftSwap,
  acceptSwapRequest: ShiftApi.acceptSwapRequest,
  decideSwapRequest: ShiftApi.decideSwapRequest,
  cancelSwapRequest: ShiftApi.cancelSwapRequest,

  // Attendance (delegated to AttendanceApi)
  getActiveAttendance: AttendanceApi.getActiveAttendance,
  listAttendances: AttendanceApi.listAttendances,
  getMyAttendance: AttendanceApi.getMyAttendance,
  clockIn: AttendanceApi.clockIn,
  clockOut: AttendanceApi.clockOut,
  startBreak: AttendanceApi.startBreak,
  endBreak: AttendanceApi.endBreak,
  autoClockOut: AttendanceApi.autoClockOut,
  manualAdjustAttendance: AttendanceApi.manualAdjust,
  getAttendanceById: AttendanceApi.getAttendanceById,

  // EOD (delegated to EodApi)
  createEodReport: EodApi.createEodReport,
  updateEodReport: EodApi.updateEodReport,
  reviewEodReport: EodApi.reviewEodReport,
  getMyEodReports: EodApi.getMyEodReports,
  getEodReportsPage: EodApi.getEodReportsPage,
  getEodReportById: EodApi.getEodReportById,
  deleteEodReport: EodApi.deleteEodReport,

  // Timesheets (delegated to TimesheetApi)
  listTimesheets: TimesheetApi.listTimesheets,
  getMyTimesheets: TimesheetApi.getMyTimesheets,
  getCurrentPeriodTimesheet: TimesheetApi.getCurrentPeriodTimesheet,
  getTimesheetById: TimesheetApi.getTimesheetById,
  submitTimesheet: TimesheetApi.submitTimesheet,
  reviewTimesheet: TimesheetApi.reviewTimesheet,
};

export { ShiftApi, AttendanceApi, EodApi, TimesheetApi };
