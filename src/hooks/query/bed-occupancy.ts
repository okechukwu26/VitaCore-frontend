"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  BedOccupancyApi,
  type BedOccupancy,
  type BedOccupancyStats,
} from "@/lib/api/bed-occupancy";

export const bedOccupancyQueryKeys = {
  stats: () => ["bed-occupancies", "stats"] as const,
  active: () => ["bed-occupancies", "active"] as const,
  available: (params?: Record<string, any>) => ["bed-occupancies", "available", params] as const,
  history: (bedId: string) => ["bed-occupancies", "history", bedId] as const,
};

export function useBedOccupancyStatsQuery(
  options?: Omit<UseQueryOptions<BedOccupancyStats, Error>, "queryKey" | "queryFn">
) {
  return useQuery<BedOccupancyStats, Error>({
    queryKey: bedOccupancyQueryKeys.stats(),
    queryFn: BedOccupancyApi.getOccupancyStats,
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useActiveOccupanciesQuery(
  options?: Omit<UseQueryOptions<BedOccupancy[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<BedOccupancy[], Error>({
    queryKey: bedOccupancyQueryKeys.active(),
    queryFn: BedOccupancyApi.getActiveOccupancies,
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useAvailableBedsQuery(
  params?: { wardId?: string; bedType?: string },
  options?: Omit<UseQueryOptions<any[], Error>, "queryKey" | "queryFn">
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
  options?: Omit<UseQueryOptions<BedOccupancy[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<BedOccupancy[], Error>({
    queryKey: bedOccupancyQueryKeys.history(bedId),
    queryFn: () => BedOccupancyApi.getBedHistory(bedId),
    enabled: Boolean(bedId),
    ...options,
  });
}
