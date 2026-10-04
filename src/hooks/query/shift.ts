// src/hooks/query/shift.ts
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  ShiftApi,
  StaffShift,
  ShiftFilterParams,
  ShiftStatus,
  ShiftSwapRequest,
  SwapStatus,
} from "@/lib/api/shift";
import { ShiftType } from "@/lib/api/rota";

export const shiftQueryKeys = {
  all: ["shifts"] as const,
  list: (filter?: ShiftFilterParams) => ["shifts", "list", filter] as const,
  myShifts: (filter?: {
    startDate?: string;
    endDate?: string;
    status?: ShiftStatus;
  }) => ["shifts", "my-shifts", filter] as const,
  openShifts: (filter?: {
    departmentId?: string;
    locationId?: string;
    shiftType?: ShiftType;
    startDate?: string;
    endDate?: string;
    search?: string;
  }) => ["shifts", "open", filter] as const,
  detail: (id: string) => ["shifts", "detail", id] as const,
  swaps: (filter?: {
    userId?: string;
    targetUserId?: string;
    status?: SwapStatus;
    shiftId?: string;
  }) => ["shifts", "swaps", filter] as const,
};

export function useShiftsQuery(
  filter?: ShiftFilterParams,
  options?: Omit<
    UseQueryOptions<StaffShift[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: shiftQueryKeys.list(filter),
    queryFn: () => ShiftApi.getShifts(filter),
    ...options,
  });
}

export function useMyShiftsQuery(
  filter?: { startDate?: string; endDate?: string; status?: ShiftStatus },
  options?: Omit<
    UseQueryOptions<StaffShift[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: shiftQueryKeys.myShifts(filter),
    queryFn: () => ShiftApi.getMyShifts(filter),
    ...options,
  });
}

export function useOpenShiftsQuery(
  filter?: {
    departmentId?: string;
    locationId?: string;
    shiftType?: ShiftType;
    startDate?: string;
    endDate?: string;
    search?: string;
  },
  options?: Omit<
    UseQueryOptions<StaffShift[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: shiftQueryKeys.openShifts(filter),
    queryFn: () => ShiftApi.getOpenShifts(filter),
    ...options,
  });
}

export function useShiftDetailQuery(
  id: string,
  options?: Omit<UseQueryOptions<StaffShift, Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: shiftQueryKeys.detail(id),
    queryFn: () => ShiftApi.getShiftById(id),
    enabled: Boolean(id),
    ...options,
  });
}

export function useShiftSwapsQuery(
  filter?: {
    userId?: string;
    targetUserId?: string;
    status?: SwapStatus;
    shiftId?: string;
  },
  options?: Omit<
    UseQueryOptions<ShiftSwapRequest[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: shiftQueryKeys.swaps(filter),
    queryFn: () => ShiftApi.getSwapRequests(filter),
    ...options,
  });
}
