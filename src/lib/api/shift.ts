// src/lib/api/shift.ts
import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { ShiftType } from "./rota";

export type ShiftStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "SWAP_REQUESTED"
  | "COMPLETED"
  | "ABSENT"
  | "SWAPPED"
  | "CANCELLED";

export type SwapStatus =
  | "PENDING_PEER"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
  | "EXPIRED"
  | "PENDING_ACCEPTANCE"
  | "ACCEPTED";

export interface StaffShift {
  id: string;
  tenantId: string;
  shiftTemplateId?: string | null;
  shiftTemplateName?: string;
  shiftColor?: string;
  userId: string;
  membershipId?: string | null;
  staffProfileId?: string | null;
  assignedById?: string | null;
  departmentId?: string | null;
  locationId?: string | null;
  shiftType: ShiftType;
  status: ShiftStatus;

  isExtraShift?: boolean;
  isOpen?: boolean;
  claimedAt?: string | null;

  shiftDate: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  startsAt: string; // ISO DateTime
  endsAt: string; // ISO DateTime
  timezone?: string;

  role?: string | null;
  wardOrLocation?: string | null;
  notes?: string | null;

  staffName?: string;
  staffEmail?: string;
  departmentName?: string;
  locationName?: string;
  assignedByName?: string;
  attendance?: any[];

  createdAt?: string;
  updatedAt?: string;
}

export interface ShiftSwapRequest {
  id: string;
  tenantId: string;
  shiftId: string;
  requestedById?: string;
  requestingUserId?: string;
  targetUserId?: string | null;
  status: SwapStatus;
  reason?: string | null;
  rejectionReason?: string | null;
  acceptedAt?: string | null;
  approvedById?: string | null;
  reviewedById?: string | null;
  decidedAt?: string | null;
  reviewedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;

  requestedByName?: string;
  requestedByEmail?: string;
  targetUserName?: string;
  approvedByName?: string;

  shift?: StaffShift;
  requestingUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  targetUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  reviewedBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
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
  isOpen?: boolean;
  isExtraShift?: boolean;
  page?: number;
  pageSize?: number;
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

export const ShiftApi = {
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
      if (filter?.isOpen !== undefined)
        params.set("isOpen", String(filter.isOpen));
      if (filter?.isExtraShift !== undefined)
        params.set("isExtraShift", String(filter.isExtraShift));

      const qs = params.toString() ? `?${params.toString()}` : "";
      return await unwrapApiResponse<StaffShift[]>(
        apiClient.get(`/shifts${qs}`),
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
        apiClient.get(`/shifts/my-shifts${qs}`),
      );
    } catch {
      return [];
    }
  },

  async getOpenShifts(filter?: {
    departmentId?: string;
    locationId?: string;
    shiftType?: ShiftType;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<StaffShift[]> {
    try {
      const params = new URLSearchParams();
      if (filter?.departmentId) params.set("departmentId", filter.departmentId);
      if (filter?.locationId) params.set("locationId", filter.locationId);
      if (filter?.shiftType) params.set("shiftType", filter.shiftType);
      if (filter?.startDate) params.set("startDate", filter.startDate);
      if (filter?.endDate) params.set("endDate", filter.endDate);
      if (filter?.search) params.set("search", filter.search);

      const qs = params.toString() ? `?${params.toString()}` : "";
      return await unwrapApiResponse<StaffShift[]>(
        apiClient.get(`/shifts/open${qs}`),
      );
    } catch {
      return [];
    }
  },

  async getShiftById(id: string): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(apiClient.get(`/shifts/${id}`));
  },

  async scheduleShift(input: CreateShiftPayload): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(apiClient.post("/shifts", input));
  },

  async requestExtraShift(input: ExtraShiftPayload): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(
      apiClient.post("/shifts/extra", input),
    );
  },

  async claimOpenShift(id: string): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(
      apiClient.post(`/shifts/${id}/claim`),
    );
  },

  async updateShift(
    id: string,
    input: Partial<StaffShift>,
  ): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(
      apiClient.patch(`/shifts/${id}`, input),
    );
  },

  async deleteShift(id: string): Promise<void> {
    return unwrapApiResponse<void>(apiClient.delete(`/shifts/${id}`));
  },

  // Swaps
  async getSwapRequests(filter?: {
    userId?: string;
    targetUserId?: string;
    status?: SwapStatus;
    shiftId?: string;
  }): Promise<ShiftSwapRequest[]> {
    try {
      const params = new URLSearchParams();
      if (filter?.userId) params.set("userId", filter.userId);
      if (filter?.targetUserId)
        params.set("targetUserId", filter.targetUserId);
      if (filter?.status) params.set("status", filter.status);
      if (filter?.shiftId) params.set("shiftId", filter.shiftId);

      const qs = params.toString() ? `?${params.toString()}` : "";
      return await unwrapApiResponse<ShiftSwapRequest[]>(
        apiClient.get(`/shifts/swaps/requests${qs}`),
      );
    } catch {
      return [];
    }
  },

  async requestShiftSwap(
    shiftId: string,
    targetUserId: string,
    reason?: string,
  ): Promise<ShiftSwapRequest> {
    return unwrapApiResponse<ShiftSwapRequest>(
      apiClient.post(`/shifts/${shiftId}/swap`, { targetUserId, reason }),
    );
  },

  async acceptSwapRequest(swapId: string): Promise<ShiftSwapRequest> {
    return unwrapApiResponse<ShiftSwapRequest>(
      apiClient.post(`/shifts/swaps/${swapId}/accept`),
    );
  },

  async declineSwapRequest(
    swapId: string,
    reason?: string,
  ): Promise<ShiftSwapRequest> {
    return unwrapApiResponse<ShiftSwapRequest>(
      apiClient.post(`/shifts/swaps/${swapId}/decline`, { reason }),
    );
  },

  async decideSwapRequest(
    swapId: string,
    decision: "APPROVE" | "REJECT",
    rejectionReason?: string,
  ): Promise<ShiftSwapRequest> {
    return unwrapApiResponse<ShiftSwapRequest>(
      apiClient.patch(`/shifts/swaps/${swapId}/decide`, {
        decision,
        rejectionReason,
      }),
    );
  },

  async cancelSwapRequest(swapId: string): Promise<ShiftSwapRequest> {
    return unwrapApiResponse<ShiftSwapRequest>(
      apiClient.post(`/shifts/swaps/${swapId}/cancel`),
    );
  },

  async transferShift(
    id: string,
    targetUserId: string,
    transferNotes?: string,
  ): Promise<StaffShift> {
    return unwrapApiResponse<StaffShift>(
      apiClient.post(`/shifts/${id}/transfer`, { targetUserId, transferNotes }),
    );
  },
};
