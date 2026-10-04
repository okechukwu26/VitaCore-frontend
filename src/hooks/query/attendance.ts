// src/hooks/query/attendance.ts
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  AttendanceApi,
  AttendanceFilterParams,
  PaginatedAttendance,
  ShiftAttendance,
} from "@/lib/api/attendance";

export const attendanceQueryKeys = {
  all: ["attendance"] as const,
  active: ["attendance", "active"] as const,
  list: (filter?: AttendanceFilterParams) =>
    ["attendance", "list", filter] as const,
  myAttendance: (filter?: AttendanceFilterParams) =>
    ["attendance", "my-attendance", filter] as const,
  detail: (id: string) => ["attendance", "detail", id] as const,
};

export function useActiveAttendanceQuery(
  options?: Omit<
    UseQueryOptions<ShiftAttendance | null, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: attendanceQueryKeys.active,
    queryFn: AttendanceApi.getActiveAttendance,
    refetchInterval: 4_000,
    ...options,
  });
}

export function useAttendancesQuery(
  filter?: AttendanceFilterParams,
  options?: Omit<
    UseQueryOptions<PaginatedAttendance, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: attendanceQueryKeys.list(filter),
    queryFn: () => AttendanceApi.listAttendances(filter),
    refetchInterval: 8_000,
    ...options,
  });
}

export function useMyAttendanceQuery(
  filter?: AttendanceFilterParams,
  options?: Omit<
    UseQueryOptions<PaginatedAttendance, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: attendanceQueryKeys.myAttendance(filter),
    queryFn: () => AttendanceApi.getMyAttendance(filter),
    refetchInterval: 4_000,
    ...options,
  });
}

export function useAttendanceDetailQuery(
  id: string,
  options?: Omit<
    UseQueryOptions<ShiftAttendance, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: attendanceQueryKeys.detail(id),
    queryFn: () => AttendanceApi.getAttendanceById(id),
    enabled: Boolean(id),
    ...options,
  });
}
