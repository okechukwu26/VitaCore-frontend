// src/lib/api/leave.ts
import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export type LeaveType =
  | "ANNUAL"
  | "SICK"
  | "MATERNITY"
  | "PATERNITY"
  | "UNPAID"
  | "COMPASSIONATE"
  | "STUDY"
  | "OTHER";

export type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export interface LeaveRequestRecord {
  id: string;
  tenantId: string;
  userId: string;
  membershipId?: string | null;
  departmentId?: string | null;
  locationId?: string | null;
  leaveType: LeaveType;
  status: LeaveStatus;
  startDate: string;
  endDate: string;
  daysCount: number;
  reason?: string | null;
  reviewNote?: string | null;
  reviewedById?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;

  staffName?: string;
  staffEmail?: string;
  departmentName?: string;
  locationName?: string;
  reviewedByName?: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  department?: { id: string; name: string };
  location?: { id: string; name: string };
  reviewedBy?: {
    firstName: string;
    lastName: string;
    email?: string;
  };
}

export interface PaginatedLeaveRequests {
  items: LeaveRequestRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface LeaveFilterParams {
  userId?: string;
  membershipId?: string;
  departmentId?: string;
  locationId?: string;
  status?: LeaveStatus;
  leaveType?: LeaveType;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface CreateLeaveRequestPayload {
  membershipId?: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  daysCount?: number;
  reason?: string;
  departmentId?: string;
  locationId?: string;
}

export interface ReviewLeaveRequestPayload {
  status: "APPROVED" | "REJECTED";
  reviewNote?: string;
  adjustedStartDate?: string;
  adjustedEndDate?: string;
}

export const LeaveApi = {
  async getLeaveRequests(
    filter?: LeaveFilterParams,
  ): Promise<PaginatedLeaveRequests> {
    const params = new URLSearchParams();
    if (filter?.userId) params.set("userId", filter.userId);
    if (filter?.membershipId) params.set("membershipId", filter.membershipId);
    if (filter?.departmentId) params.set("departmentId", filter.departmentId);
    if (filter?.locationId) params.set("locationId", filter.locationId);
    if (filter?.status) params.set("status", filter.status);
    if (filter?.leaveType) params.set("leaveType", filter.leaveType);
    if (filter?.startDate) params.set("startDate", filter.startDate);
    if (filter?.endDate) params.set("endDate", filter.endDate);
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));

    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedLeaveRequests>(
      apiClient.get(`/leave${qs}`),
    );
  },

  async getMyLeaveRequests(
    filter?: LeaveFilterParams,
  ): Promise<PaginatedLeaveRequests> {
    const params = new URLSearchParams();
    if (filter?.membershipId) params.set("membershipId", filter.membershipId);
    if (filter?.status) params.set("status", filter.status);
    if (filter?.leaveType) params.set("leaveType", filter.leaveType);
    if (filter?.startDate) params.set("startDate", filter.startDate);
    if (filter?.endDate) params.set("endDate", filter.endDate);
    if (filter?.search) params.set("search", filter.search);
    if (filter?.page) params.set("page", String(filter.page));
    if (filter?.pageSize) params.set("pageSize", String(filter.pageSize));

    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PaginatedLeaveRequests>(
      apiClient.get(`/leave/my-requests${qs}`),
    );
  },

  async getLeaveRequestById(id: string): Promise<LeaveRequestRecord> {
    return unwrapApiResponse<LeaveRequestRecord>(
      apiClient.get(`/leave/${id}`),
    );
  },

  async requestLeave(
    payload: CreateLeaveRequestPayload,
  ): Promise<LeaveRequestRecord> {
    return unwrapApiResponse<LeaveRequestRecord>(
      apiClient.post("/leave/request", payload),
    );
  },

  async reviewLeave(
    id: string,
    payload: ReviewLeaveRequestPayload,
  ): Promise<LeaveRequestRecord> {
    return unwrapApiResponse<LeaveRequestRecord>(
      apiClient.patch(`/leave/${id}/review`, payload),
    );
  },

  async cancelLeave(id: string): Promise<{ success: boolean }> {
    return unwrapApiResponse<{ success: boolean }>(
      apiClient.delete(`/leave/${id}`),
    );
  },
};
