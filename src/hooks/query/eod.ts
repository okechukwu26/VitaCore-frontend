// src/hooks/query/eod.ts
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  EodApi,
  EodReportFilterParams,
  PaginatedEodReports,
  ShiftEodReport,
} from "@/lib/api/eod";

export const eodQueryKeys = {
  all: ["eod"] as const,
  list: (filter?: EodReportFilterParams) => ["eod", "list", filter] as const,
  myReports: (filter?: EodReportFilterParams) =>
    ["eod", "my-reports", filter] as const,
  detail: (id: string) => ["eod", "detail", id] as const,
  canSubmit: (date?: string) => ["eod", "can-submit", date] as const,
};

export function useEodReportsQuery(
  filter?: EodReportFilterParams,
  options?: Omit<
    UseQueryOptions<PaginatedEodReports, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: eodQueryKeys.list(filter),
    queryFn: () => EodApi.getEodReportsPage(filter),
    ...options,
  });
}

export function useMyEodReportsQuery(
  filter?: EodReportFilterParams,
  options?: Omit<
    UseQueryOptions<PaginatedEodReports, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: eodQueryKeys.myReports(filter),
    queryFn: () => EodApi.getMyEodReports(filter),
    ...options,
  });
}

export function useEodReportDetailQuery(
  id: string,
  options?: Omit<
    UseQueryOptions<ShiftEodReport, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: eodQueryKeys.detail(id),
    queryFn: () => EodApi.getEodReportById(id),
    enabled: Boolean(id),
    ...options,
  });
}

export function useCanSubmitEodQuery(
  date?: string,
  options?: Omit<
    UseQueryOptions<import("@/lib/api/eod").CanSubmitEodResponse, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: eodQueryKeys.canSubmit(date),
    queryFn: () => EodApi.checkCanSubmit(date),
    staleTime: 0,
    refetchOnMount: "always",
    ...options,
  });
}
