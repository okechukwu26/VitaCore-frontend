// src/hooks/query/rota.ts
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  ActiveStaff,
  RotaApi,
  ShiftTemplate,
  ShiftTemplateFilterParams,
  ShiftTemplatePreset,
} from "@/lib/api/rota";

export const rotaQueryKeys = {
  all: ["rota"] as const,
  templates: (filter?: ShiftTemplateFilterParams) =>
    ["rota", "templates", filter] as const,
  templatePresets: ["rota", "templates", "presets"] as const,
  templateDetail: (id: string) => ["rota", "templates", id] as const,
  staff: (departmentId?: string, locationId?: string) =>
    ["rota", "staff", departmentId, locationId] as const,
};

export function useShiftTemplatesQuery(
  filter?: ShiftTemplateFilterParams,
  options?: Omit<
    UseQueryOptions<ShiftTemplate[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: rotaQueryKeys.templates(filter),
    queryFn: () => RotaApi.listShiftTemplates(filter),
    ...options,
  });
}

export function useShiftTemplatePresetsQuery(
  options?: Omit<
    UseQueryOptions<ShiftTemplatePreset[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: rotaQueryKeys.templatePresets,
    queryFn: () => RotaApi.getPresetShiftTemplates(),
    ...options,
  });
}

export function useActiveRotaStaffQuery(
  departmentId?: string,
  locationId?: string,
  options?: Omit<
    UseQueryOptions<ActiveStaff[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: rotaQueryKeys.staff(departmentId, locationId),
    queryFn: () => RotaApi.getActiveStaff(departmentId, locationId),
    ...options,
  });
}

// Re-export query hooks from dedicated modules for seamless backward compatibility
export {
  useShiftsQuery,
  useMyShiftsQuery,
  useOpenShiftsQuery,
  useShiftDetailQuery,
  useShiftSwapsQuery,
  shiftQueryKeys,
} from "./shift";

export {
  useActiveAttendanceQuery,
  useAttendancesQuery,
  useMyAttendanceQuery,
  useAttendanceDetailQuery,
  attendanceQueryKeys,
} from "./attendance";

export {
  useEodReportsQuery,
  useMyEodReportsQuery,
  useEodReportDetailQuery,
  eodQueryKeys,
} from "./eod";

export {
  useTimesheetsQuery,
  useMyTimesheetsQuery,
  useCurrentPeriodTimesheetQuery,
  useTimesheetDetailQuery,
  timesheetQueryKeys,
} from "./timesheet";
