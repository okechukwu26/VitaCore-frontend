"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  WardsBedsApi,
  type Ward,
  type Room,
  type Bed,
} from "@/lib/api/wards-beds";
import { PaginatedDataRes } from "@/interface/http";
import { useState } from "react";
export interface WardQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  locationId?: string;
  wardType?: string;
  isActive?: boolean;
}

export const wardsBedsQueryKeys = {
  all: ["wards"] as const,
  wards: (params?: Record<string, any>) => ["wards", params] as const,
  rooms: (params?: Record<string, any>) => ["rooms", params] as const,
  beds: (params?: Record<string, any>) => ["beds", params] as const,
  paginated: (query: WardQuery) =>
    [...wardsBedsQueryKeys.all, "paginated", query] as const,
};
export function useGetPaginatedWards(
  options?: Omit<
    UseQueryOptions<PaginatedDataRes<Ward>, Error>,
    "queryKey" | "queryFn"
  >,
) {
  const [query, setQuery] = useState<WardQuery>({
    page: 1,
    limit: 10,
    search: "",
    status: "ACTIVE",
  });

  const queryResult = useQuery<PaginatedDataRes<Ward>, Error>({
    ...options,

    queryKey: wardsBedsQueryKeys.paginated(query),

    queryFn: () => WardsBedsApi.getPaginatedWards(query),
  });

  return {
    ...queryResult,

    query,

    setQuery,

    updateQuery: (updates: Partial<WardQuery>) => {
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

export function useWardsQuery(
  params?: { locationId?: string; wardType?: string; isActive?: boolean },
  options?: Omit<UseQueryOptions<Ward[], Error>, "queryKey" | "queryFn">,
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
  options?: Omit<UseQueryOptions<Room[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery<Room[], Error>({
    queryKey: wardsBedsQueryKeys.rooms(params),
    queryFn: () => WardsBedsApi.getRooms(params),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useBedsQuery(
  params?: {
    roomId?: string;
    wardId?: string;
    status?: string;
    bedType?: string;
  },
  options?: Omit<UseQueryOptions<Bed[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery<Bed[], Error>({
    queryKey: wardsBedsQueryKeys.beds(params),
    queryFn: () => WardsBedsApi.getBeds(params),
    staleTime: 30 * 1000,
    ...options,
  });
}
