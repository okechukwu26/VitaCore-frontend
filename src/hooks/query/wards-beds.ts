"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { WardsBedsApi, type Ward, type Room, type Bed } from "@/lib/api/wards-beds";

export const wardsBedsQueryKeys = {
  wards: (params?: Record<string, any>) => ["wards", params] as const,
  rooms: (params?: Record<string, any>) => ["rooms", params] as const,
  beds: (params?: Record<string, any>) => ["beds", params] as const,
};

export function useWardsQuery(
  params?: { locationId?: string; wardType?: string; isActive?: boolean },
  options?: Omit<UseQueryOptions<Ward[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<Ward[], Error>({
    queryKey: wardsBedsQueryKeys.wards(params),
    queryFn: () => WardsBedsApi.getWards(params),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useRoomsQuery(
  params?: { wardId?: string; roomType?: string },
  options?: Omit<UseQueryOptions<Room[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<Room[], Error>({
    queryKey: wardsBedsQueryKeys.rooms(params),
    queryFn: () => WardsBedsApi.getRooms(params),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useBedsQuery(
  params?: { roomId?: string; wardId?: string; status?: string; bedType?: string },
  options?: Omit<UseQueryOptions<Bed[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<Bed[], Error>({
    queryKey: wardsBedsQueryKeys.beds(params),
    queryFn: () => WardsBedsApi.getBeds(params),
    staleTime: 30 * 1000,
    ...options,
  });
}
