// src/lib/api/timesheet.ts
import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { ShiftAttendance } from "./rota";

export type TimesheetStatus = "OPEN" | "SUBMITTED" | "APPROVED" | "REJECTED";

export interface TimesheetRecord {
  id: string;
  tenantId: string;
  membershipId: string;
  userId?: string;

  periodStart: string;
  periodEnd: string;
  status: TimesheetStatus;

  shiftsWorked: number;
  absentShifts: number;
  workedSeconds: number;
  breakSeconds: number;
  overtimeSeconds: number;
  lateSeconds: number;
  earlyDepartureSeconds: number;
  exceptionCount: number;

  submittedAt?: string | null;
  reviewedById?: string | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;

  staffName?: string;
  staffEmail?: string;
  departmentName?: string;
  locationName?: string;
  reviewedByName?: string;
  attendances?: ShiftAttendance[];

  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedTimesheets {
  items: TimesheetRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TimesheetFilterParams {
  membershipId?: string;
  userId?: string;
  status?: TimesheetStatus;
  departmentId?: string;
  locationId?: string;
  periodStart?: string;
  periodEnd?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export const TimesheetApi = {
  async listTimesheets(
    filter?: TimesheetFilterParams,
  ): Promise<PaginatedTimesheets> {
    const params = new URLSearchParams();
    if (filter?.membershipId) params.set("membershipId", filter.membershipId);
    if (filter?.userId) params.set("userId", filter.userId);
    if (filter?.status) params.set("status", filter.status);
    if (filter?.departmentId) params.set("departmentId", filter.departmentId);
    if (filter?.locationId) params.set("locationId", filter.locationId);
    if (filter?.periodStart) params.set("periodStart", filter.periodStart);
    if (filter?.periodEnd) params.set("periodEnd", filter.periodEnd);
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));

    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedTimesheets>(
      apiClient.get(`/timesheets${qs}`),
    );
  },

  async getMyTimesheets(filter?: {
    status?: TimesheetStatus;
    periodStart?: string;
    periodEnd?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedTimesheets> {
    const params = new URLSearchParams();
    if (filter?.status) params.set("status", filter.status);
    if (filter?.periodStart) params.set("periodStart", filter.periodStart);
    if (filter?.periodEnd) params.set("periodEnd", filter.periodEnd);
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));

    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedTimesheets>(
      apiClient.get(`/timesheets/my-timesheets${qs}`),
    );
  },

  async getCurrentPeriodTimesheet(params?: {
    membershipId?: string;
    periodStart?: string;
    periodEnd?: string;
  }): Promise<TimesheetRecord> {
    const q = new URLSearchParams();
    if (params?.membershipId) q.set("membershipId", params.membershipId);
    if (params?.periodStart) q.set("periodStart", params.periodStart);
    if (params?.periodEnd) q.set("periodEnd", params.periodEnd);
    const qs = q.toString() ? `?${q.toString()}` : "";

    return unwrapApiResponse<TimesheetRecord>(
      apiClient.get(`/timesheets/current-period${qs}`),
    );
  },

  async getTimesheetById(id: string): Promise<TimesheetRecord> {
    return unwrapApiResponse<TimesheetRecord>(
      apiClient.get(`/timesheets/${id}`),
    );
  },

  async submitTimesheet(
    id: string,
    membershipId?: string,
  ): Promise<TimesheetRecord> {
    return unwrapApiResponse<TimesheetRecord>(
      apiClient.post(`/timesheets/${id}/submit`, { membershipId }),
    );
  },

  async reviewTimesheet(
    id: string,
    payload: {
      status: "APPROVED" | "REJECTED";
      reviewNote?: string;
    },
  ): Promise<TimesheetRecord> {
    return unwrapApiResponse<TimesheetRecord>(
      apiClient.patch(`/timesheets/${id}/review`, payload),
    );
  },

  // Timesheet Container APIs
  async getContainers(): Promise<TimesheetContainer[]> {
    return unwrapApiResponse<TimesheetContainer[]>(
      apiClient.get("/timesheets/containers"),
    );
  },

  async getCurrentContainer(): Promise<TimesheetContainer> {
    return unwrapApiResponse<TimesheetContainer>(
      apiClient.get("/timesheets/containers/current"),
    );
  },

  async getContainerById(id: string): Promise<TimesheetContainer> {
    return unwrapApiResponse<TimesheetContainer>(
      apiClient.get(`/timesheets/containers/${id}`),
    );
  },

  async calculateContainerTotals(id: string): Promise<TimesheetContainer> {
    return unwrapApiResponse<TimesheetContainer>(
      apiClient.post(`/timesheets/containers/${id}/calculate`),
    );
  },

  async getContainerEntries(
    containerId: string,
    filter?: { membershipId?: string; status?: TimesheetEntryStatus },
  ): Promise<TimesheetEntry[]> {
    const q = new URLSearchParams();
    if (filter?.membershipId) q.set("membershipId", filter.membershipId);
    if (filter?.status) q.set("status", filter.status);
    const qs = q.toString() ? `?${q.toString()}` : "";
    return unwrapApiResponse<TimesheetEntry[]>(
      apiClient.get(`/timesheets/containers/${containerId}/entries${qs}`),
    );
  },

  async createManualEntry(
    payload: CreateManualEntryPayload,
  ): Promise<TimesheetEntry> {
    return unwrapApiResponse<TimesheetEntry>(
      apiClient.post("/timesheets/entries", payload),
    );
  },

  async reviewEntry(
    id: string,
    decision: "APPROVE" | "REJECT",
    notes?: string,
  ): Promise<TimesheetEntry> {
    return unwrapApiResponse<TimesheetEntry>(
      apiClient.patch(`/timesheets/entries/${id}/review`, { decision, notes }),
    );
  },
};

export type TimesheetContainerStatus =
  | "OPEN"
  | "SUBMITTED"
  | "APPROVED"
  | "LOCKED";

export type TimesheetEntryStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface StaffContainerSummary {
  membershipId: string;
  staffName?: string;
  staffEmail?: string;
  totalWorkedSeconds: number;
  totalBreakSeconds: number;
  totalOvertimeSeconds: number;
  entryCount: number;
}

export interface TimesheetContainer {
  id: string;
  tenantId: string;
  title: string;
  periodType: "WEEKLY" | "BI_WEEKLY" | "MONTHLY" | "CUSTOM";
  periodStart: string;
  periodEnd: string;
  status: TimesheetContainerStatus;
  totalWorkedSeconds: number;
  totalBreakSeconds: number;
  totalOvertimeSeconds: number;
  entryCount: number;
  calculatedAt?: string | null;
  reviewedById?: string | null;
  reviewedAt?: string | null;
  reviewNotes?: string | null;
  staffSummaries?: StaffContainerSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface TimesheetEntry {
  id: string;
  containerId: string;
  membershipId: string;
  userId: string;
  attendanceId?: string | null;
  shiftId?: string | null;
  entryDate: string;
  startsAt: string;
  endsAt: string;
  workedSeconds: number;
  breakSeconds: number;
  overtimeSeconds: number;
  status: TimesheetEntryStatus;
  isManual: boolean;
  notes?: string | null;
  staffName?: string;
  staffEmail?: string;
  shiftType?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateManualEntryPayload {
  membershipId?: string;
  userId?: string;
  entryDate: string;
  startsAt: string;
  endsAt: string;
  workedMinutes?: number;
  breakMinutes?: number;
  overtimeMinutes?: number;
  notes: string;
  shiftId?: string;
}
