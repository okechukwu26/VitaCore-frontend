"use client";

import { DashboardOverviewMetrics } from "@/interface/overview";
import { fetchDashboardOverview } from "@/lib/api/analytic";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

export const analyticKey = {
  getDashboard: ["get dashbaord"] as const,
};

export function useGetDashboardAnalytic(
  option?: Omit<
    UseQueryOptions<DashboardOverviewMetrics, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<DashboardOverviewMetrics, Error>({
    queryKey: analyticKey.getDashboard,
    queryFn: fetchDashboardOverview,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}
