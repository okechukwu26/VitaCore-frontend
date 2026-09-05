"use client";

import { Location } from "@/interface/location";
import { PaginatedDataRes } from "@/interface/http";
import { LocationApi } from "@/lib/api/location";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { useState } from "react";

export interface LocationQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const locationQueryKeys = {
  all: ["locations"] as const,
  stats: ["location_stats"] as const,
  locations_slim: ["locations_slim"] as const,
  paginated: (query: LocationQuery) =>
    [...locationQueryKeys.all, "paginated", query] as const,

  detail: (id: string) => [...locationQueryKeys.all, "detail", id] as const,
};

type LocationQueryOptions = Omit<
  UseQueryOptions<PaginatedDataRes<Location>, Error>,
  "queryKey" | "queryFn"
>;

type LocationDetailQueryOptions = Omit<
  UseQueryOptions<Location, Error>,
  "queryKey" | "queryFn"
>;
type LocationDetailQueryOptionsSlim = Omit<
  UseQueryOptions<Location[], Error>,
  "queryKey" | "queryFn"
>;
type LocationStatsQueryOptions = Omit<
  UseQueryOptions<{ active: number; inActive: number }, Error>,
  "queryKey" | "queryFn"
>;
type AllLocationQueryOption = Omit<
  UseQueryOptions<Location[], Error>,
  "queryFn" | "queryKey"
>;

export function useGetPaginatedLocation(options?: LocationQueryOptions) {
  const [query, setQuery] = useState<LocationQuery>({
    page: 1,
    limit: 10,
    search: "",
    status: "ACTIVE",
  });

  const queryResult = useQuery<PaginatedDataRes<Location>, Error>({
    ...options,

    queryKey: locationQueryKeys.paginated(query),

    queryFn: () => LocationApi.getPaginatedLocations(query),
  });

  return {
    ...queryResult,

    query,

    setQuery,

    updateQuery: (updates: Partial<LocationQuery>) => {
      setQuery((previous) => ({
        ...previous,
        ...updates,
      }));
    },

    resetQuery: () => {
      setQuery({
        page: 1,
        limit: 10,
      });
    },
  };
}
export function useGetAllLocations(options?: AllLocationQueryOption) {
  return useQuery<Location[], Error>({
    ...options,
    queryKey: locationQueryKeys.all,
    queryFn: LocationApi.fetchLocations,
  });
}

export function useGetLocation(
  id: string,
  options?: LocationDetailQueryOptions,
) {
  return useQuery<Location, Error>({
    ...options,

    queryKey: locationQueryKeys.detail(id),

    queryFn: () => LocationApi.getLocation(id),

    enabled: !!id && (options?.enabled ?? true),
  });
}
export function useGetLocationStats(option?: LocationStatsQueryOptions) {
  return useQuery<{ active: number; inActive: number }, Error>({
    ...option,
    queryKey: locationQueryKeys.stats,
    queryFn: () => LocationApi.getLocationStats(),
    staleTime: 5000,
  });
}
export function useGetLocations(option?: LocationDetailQueryOptionsSlim) {
  return useQuery<Location[], Error>({
    ...option,
    queryKey: locationQueryKeys.locations_slim,
    queryFn: () => LocationApi.getLocations(),
    staleTime: 5000,
  });
}
