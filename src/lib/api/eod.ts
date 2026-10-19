// src/lib/api/eod.ts
import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { ShiftType } from "./rota";
import { ShiftAttendance } from "./attendance";

export type EodReviewStatus = "PENDING" | "APPROVED" | "CHANGES_REQUESTED";
export type IncidentSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface IncidentItem {
  id?: string;
  severity: IncidentSeverity;
  description: string;
  actionTaken?: string | null;
  status?: string;
  occurredAt?: string;
}

export interface ShiftEodReport {
  id: string;
  attendanceId: string;
  shiftId?: string | null;
  shiftType?: string;
  userId: string;
  summary: string;
  dutiesCompleted?: string | null;
  patientsAttendedCount: number;
  patientHighlights?: string | null;
  equipmentOrSupplyIssues?: string | null;
  pendingTasks?: string | null;
  handoverNotes?: string | null;

  reviewStatus: EodReviewStatus;
  supervisorFeedback?: string | null;
  reviewedById?: string | null;
  reviewedAt?: string | null;
  reviewedByName?: string | null;

  authorName?: string;
  authorEmail?: string;
  handoverToUserId?: string | null;
  handoverTo?: { firstName: string; lastName: string } | null;
  departmentName?: string;
  locationName?: string;
  shiftDate?: string;
  createdAt?: string;
  updatedAt?: string;
  clockInTime?: string | null;
  clockOutTime?: string | null;
  incidents?: IncidentItem[];
  shift?: {
    shiftType: ShiftType;
    status: string;
    startTime?: string;
    endTime?: string;
    startsAt: string;
    endsAt: string;
    role?: string | null;
    wardOrLocation?: string | null;
  } | null;
  attendance?: ShiftAttendance | null;
}

export interface PaginatedEodReports {
  items: ShiftEodReport[];
  total: number;
  page: number;
  pageSize: number;
}

export interface EodReportFilterParams {
  departmentId?: string;
  locationId?: string;
  userId?: string;
  shiftId?: string;
  attendanceId?: string;
  handoverToUserId?: string;
  reviewStatus?: EodReviewStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface CreateEodReportPayload {
  attendanceId?: string | null;
  shiftId?: string | null;
  reportDate?: string;
  summary: string;
  dutiesCompleted?: string;
  patientsAttendedCount?: number;
  patientHighlights?: string;
  equipmentOrSupplyIssues?: string;
  pendingTasks?: string;
  handoverNotes?: string;
  handoverToUserId?: string;
  incidents?: {
    severity: IncidentSeverity;
    description: string;
    actionTaken?: string;
  }[];
}

export interface UpdateEodReportPayload {
  summary?: string;
  dutiesCompleted?: string;
  patientsAttendedCount?: number;
  patientHighlights?: string;
  equipmentOrSupplyIssues?: string;
  pendingTasks?: string;
  handoverNotes?: string;
  handoverToUserId?: string;
  incidents?: {
    severity: IncidentSeverity;
    description: string;
    actionTaken?: string;
  }[];
}

export const EodApi = {
  async getEodReportsPage(
    filter?: EodReportFilterParams,
  ): Promise<PaginatedEodReports> {
    const params = new URLSearchParams();
    if (filter?.departmentId) params.set("departmentId", filter.departmentId);
    if (filter?.locationId) params.set("locationId", filter.locationId);
    if (filter?.userId) params.set("userId", filter.userId);
    if (filter?.shiftId) params.set("shiftId", filter.shiftId);
    if (filter?.attendanceId)
      params.set("attendanceId", filter.attendanceId);
    if (filter?.handoverToUserId)
      params.set("handoverToUserId", filter.handoverToUserId);
    if (filter?.reviewStatus)
      params.set("reviewStatus", filter.reviewStatus);
    if (filter?.startDate) params.set("startDate", filter.startDate);
    if (filter?.endDate) params.set("endDate", filter.endDate);
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));

    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedEodReports>(
      apiClient.get(`/eod${qs}`),
    );
  },

  async getMyEodReports(
    filter?: EodReportFilterParams,
  ): Promise<PaginatedEodReports> {
    const params = new URLSearchParams();
    if (filter?.departmentId) params.set("departmentId", filter.departmentId);
    if (filter?.locationId) params.set("locationId", filter.locationId);
    if (filter?.reviewStatus)
      params.set("reviewStatus", filter.reviewStatus);
    if (filter?.startDate) params.set("startDate", filter.startDate);
    if (filter?.endDate) params.set("endDate", filter.endDate);
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));

    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedEodReports>(
      apiClient.get(`/eod/my-reports${qs}`),
    );
  },

  async getEodReportById(id: string): Promise<ShiftEodReport> {
    return unwrapApiResponse<ShiftEodReport>(apiClient.get(`/eod/${id}`));
  },

  async createEodReport(
    input: CreateEodReportPayload,
  ): Promise<ShiftEodReport> {
    return unwrapApiResponse<ShiftEodReport>(apiClient.post("/eod", input));
  },

  async updateEodReport(
    id: string,
    input: UpdateEodReportPayload,
  ): Promise<ShiftEodReport> {
    return unwrapApiResponse<ShiftEodReport>(
      apiClient.patch(`/eod/${id}`, input),
    );
  },

  async reviewEodReport(
    id: string,
    status: "APPROVED" | "CHANGES_REQUESTED",
    supervisorFeedback?: string,
  ): Promise<ShiftEodReport> {
    return unwrapApiResponse<ShiftEodReport>(
      apiClient.patch(`/eod/${id}/review`, { status, supervisorFeedback }),
    );
  },

  async deleteEodReport(id: string): Promise<void> {
    return unwrapApiResponse<void>(apiClient.delete(`/eod/${id}`));
  },

  async checkCanSubmit(date?: string): Promise<CanSubmitEodResponse> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : "";
    return unwrapApiResponse<CanSubmitEodResponse>(
      apiClient.get(`/eod/can-submit${qs}`),
    );
  },
};

export interface CanSubmitEodResponse {
  canSubmit: boolean;
  reason?: string;
  hasActiveSession: boolean;
  hasPendingShifts: boolean;
  alreadySubmitted: boolean;
}
