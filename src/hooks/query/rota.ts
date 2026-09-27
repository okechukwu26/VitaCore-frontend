// src/hooks/query/rota.ts
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  ActiveStaff,
  RotaApi,
  ShiftFilterParams,
  ShiftStatus,
  ShiftTemplate,
  ShiftTemplateFilterParams,
  ShiftTemplatePreset,
  StaffShift,
  ShiftAttendance,
  AttendanceFilterParams,
  ShiftEodReport,
} from "@/lib/api/rota";

export const rotaQueryKeys = {
  all: ["rota"] as const,
  templates: (filter?: ShiftTemplateFilterParams) =>
    ["rota", "templates", filter] as const,
  templatePresets: ["rota", "templates", "presets"] as const,
  templateDetail: (id: string) => ["rota", "templates", id] as const,
  shifts: (filter?: ShiftFilterParams) => ["rota", "shifts", filter] as const,
  myShifts: (filter?: { startDate?: string; endDate?: string; status?: ShiftStatus }) =>
    ["rota", "my-shifts", filter] as const,
  staff: (departmentId?: string, locationId?: string) =>
    ["rota", "staff", departmentId, locationId] as const,
  activeAttendance: ["rota", "attendance", "active"] as const,
  attendance: (filter?: AttendanceFilterParams) => ["rota", "attendance", filter] as const,
  eodReports: (filter?: { attendanceId?: string; userId?: string }) =>
    ["rota", "eod-reports", filter] as const,
  openShifts: (filter?: Pick<ShiftFilterParams, "departmentId" | "locationId" | "shiftType" | "startDate" | "endDate">) =>
    ["rota", "open-shifts", filter] as const,
};

export function useShiftTemplatesQuery(
  filter?: ShiftTemplateFilterParams,
  options?: Omit<UseQueryOptions<ShiftTemplate[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: rotaQueryKeys.templates(filter),
    queryFn: () => RotaApi.listShiftTemplates(filter),
    ...options,
  });
}

export function useShiftTemplatePresetsQuery(
  options?: Omit<UseQueryOptions<ShiftTemplatePreset[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: rotaQueryKeys.templatePresets,
    queryFn: () => RotaApi.getPresetShiftTemplates(),
    ...options,
  });
}

export function useShiftsQuery(
  filter?: ShiftFilterParams,
  options?: Omit<UseQueryOptions<StaffShift[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: rotaQueryKeys.shifts(filter),
    queryFn: () => RotaApi.getShifts(filter),
    ...options,
  });
}

export function useMyShiftsQuery(
  filter?: { startDate?: string; endDate?: string; status?: ShiftStatus },
  options?: Omit<UseQueryOptions<StaffShift[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: rotaQueryKeys.myShifts(filter),
    queryFn: () => RotaApi.getMyShifts(filter),
    ...options,
  });
}

export function useActiveRotaStaffQuery(
  departmentId?: string,
  locationId?: string,
  options?: Omit<UseQueryOptions<ActiveStaff[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: rotaQueryKeys.staff(departmentId, locationId),
    queryFn: () => RotaApi.getActiveStaff(departmentId, locationId),
    ...options,
  });
}

export function useActiveAttendanceQuery() {
  return useQuery({
    queryKey: rotaQueryKeys.activeAttendance,
    queryFn: RotaApi.getActiveAttendance,
    refetchInterval: 60_000,
  });
}

export function useAttendancesQuery(filter?: AttendanceFilterParams) {
  return useQuery<ShiftAttendance[]>({
    queryKey: rotaQueryKeys.attendance(filter),
    queryFn: () => RotaApi.listAttendances(filter),
  });
}

export function useEodReportsQuery(filter?: { attendanceId?: string; userId?: string }) {
  return useQuery<ShiftEodReport[]>({
    queryKey: rotaQueryKeys.eodReports(filter),
    queryFn: () => RotaApi.listEodReports(filter),
  });
}

export function useOpenShiftsQuery(
  filter?: Pick<ShiftFilterParams, "departmentId" | "locationId" | "shiftType" | "startDate" | "endDate">,
) {
  return useQuery<StaffShift[]>({
    queryKey: rotaQueryKeys.openShifts(filter),
    queryFn: () => RotaApi.getOpenShifts(filter),
  });
}
