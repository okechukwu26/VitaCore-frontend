"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  BedOccupancyApi,
  type BedOccupancy,
  type BedOccupancyStats,
  type BedOccupancyHistoryFilterParams,
  type PaginatedBedOccupancyHistory,
} from "@/lib/api/bed-occupancy";

export const bedOccupancyQueryKeys = {
  stats: () => ["bed-occupancies", "stats"] as const,
  active: () => ["bed-occupancies", "active"] as const,
  available: (params?: Record<string, any>) =>
    ["bed-occupancies", "available", params] as const,
  historyList: (params?: BedOccupancyHistoryFilterParams) =>
    ["bed-occupancies", "history-list", params] as const,
  bedHistory: (bedId: string, page?: number, limit?: number) =>
    ["bed-occupancies", "bed-history", bedId, page, limit] as const,
  history: (bedId: string) => ["bed-occupancies", "history", bedId] as const,
};

export function useBedOccupancyStatsQuery(
  options?: Omit<
    UseQueryOptions<BedOccupancyStats, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<BedOccupancyStats, Error>({
    queryKey: bedOccupancyQueryKeys.stats(),
    queryFn: BedOccupancyApi.getOccupancyStats,
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useActiveOccupanciesQuery(
  options?: Omit<
    UseQueryOptions<BedOccupancy[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<BedOccupancy[], Error>({
    queryKey: bedOccupancyQueryKeys.active(),
    queryFn: BedOccupancyApi.getActiveOccupancies,
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useBedOccupancyHistoryQuery(
  params?: BedOccupancyHistoryFilterParams,
  options?: Omit<
    UseQueryOptions<PaginatedBedOccupancyHistory, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<PaginatedBedOccupancyHistory, Error>({
    queryKey: bedOccupancyQueryKeys.historyList(params),
    queryFn: () => BedOccupancyApi.getOccupancyHistory(params),
    staleTime: 15 * 1000,
    ...options,
  });
}

export function useAvailableBedsQuery(
  params?: { wardId?: string; bedType?: string },
  options?: Omit<UseQueryOptions<any[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery<any[], Error>({
    queryKey: bedOccupancyQueryKeys.available(params),
    queryFn: () => BedOccupancyApi.getAvailableBeds(params),
    staleTime: 15 * 1000,
    ...options,
  });
}

export function useBedHistoryQuery(
  bedId: string,
  page = 1,
  limit = 20,
  options?: Omit<
    UseQueryOptions<{ bed?: any; history: PaginatedBedOccupancyHistory }, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<{ bed?: any; history: PaginatedBedOccupancyHistory }, Error>({
    queryKey: bedOccupancyQueryKeys.bedHistory(bedId, page, limit),
    queryFn: () => BedOccupancyApi.getBedHistory(bedId, page, limit),
    enabled: Boolean(bedId),
    ...options,
  });
}
