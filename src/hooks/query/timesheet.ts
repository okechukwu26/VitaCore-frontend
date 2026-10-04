// src/hooks/query/timesheet.ts
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  PaginatedTimesheets,
  TimesheetApi,
  TimesheetFilterParams,
  TimesheetRecord,
  TimesheetStatus,
} from "@/lib/api/timesheet";

export const timesheetQueryKeys = {
  all: ["timesheets"] as const,
  list: (filter?: TimesheetFilterParams) =>
    ["timesheets", "list", filter] as const,
  myTimesheets: (filter?: {
    status?: TimesheetStatus;
    periodStart?: string;
    periodEnd?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => ["timesheets", "my-timesheets", filter] as const,
  currentPeriod: (params?: {
    membershipId?: string;
    periodStart?: string;
    periodEnd?: string;
  }) => ["timesheets", "current-period", params] as const,
  detail: (id: string) => ["timesheets", "detail", id] as const,
};

export function useTimesheetsQuery(
  filter?: TimesheetFilterParams,
  options?: Omit<
    UseQueryOptions<PaginatedTimesheets, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: timesheetQueryKeys.list(filter),
    queryFn: () => TimesheetApi.listTimesheets(filter),
    ...options,
  });
}

export function useMyTimesheetsQuery(
  filter?: {
    status?: TimesheetStatus;
    periodStart?: string;
    periodEnd?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  },
  options?: Omit<
    UseQueryOptions<PaginatedTimesheets, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: timesheetQueryKeys.myTimesheets(filter),
    queryFn: () => TimesheetApi.getMyTimesheets(filter),
    ...options,
  });
}

export function useCurrentPeriodTimesheetQuery(
  params?: {
    membershipId?: string;
    periodStart?: string;
    periodEnd?: string;
  },
  options?: Omit<
    UseQueryOptions<TimesheetRecord, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: timesheetQueryKeys.currentPeriod(params),
    queryFn: () => TimesheetApi.getCurrentPeriodTimesheet(params),
    ...options,
  });
}

export function useTimesheetDetailQuery(
  id: string,
  options?: Omit<
    UseQueryOptions<TimesheetRecord, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: timesheetQueryKeys.detail(id),
    queryFn: () => TimesheetApi.getTimesheetById(id),
    enabled: Boolean(id),
    ...options,
  });
}
