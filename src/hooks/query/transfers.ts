"use client";

import { useState } from "react";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  TransfersApi,
  TenantConnectionApi,
  type PatientTransfer,
  type TenantConnection,
  type TransferQuery,
  type ConnectionQuery,
  type AvailableTenantDirectoryItem,
} from "@/lib/api/transfers";
import type { PaginatedDataRes } from "@/interface/http";

export const transferQueryKeys = {
  all: ["transfers"] as const,
  paginated: (query: TransferQuery) =>
    [...transferQueryKeys.all, "paginated", query] as const,
  detail: (id: string) => [...transferQueryKeys.all, "detail", id] as const,
  connections: ["tenant-connections"] as const,
  paginatedConnections: (query: ConnectionQuery) =>
    [...transferQueryKeys.connections, "paginated", query] as const,
  paginatedWithoutConnections: (query: ConnectionQuery) =>
    [...transferQueryKeys.connections, "without", "paginated", query] as const,
  acceptedConnections: () =>
    [...transferQueryKeys.connections, "accepted"] as const,
  directory: (search?: string) =>
    [...transferQueryKeys.connections, "directory", search] as const,
};

export function useGetPaginatedTransfers(
  initialQuery?: Partial<TransferQuery>,
  options?: Omit<
    UseQueryOptions<PaginatedDataRes<PatientTransfer>, Error>,
    "queryKey" | "queryFn"
  >,
) {
  const [query, setQuery] = useState<TransferQuery>({
    page: 1,
    limit: 10,
    direction: "all",
    ...initialQuery,
  });

  const queryResult = useQuery<PaginatedDataRes<PatientTransfer>, Error>({
    ...options,
    queryKey: transferQueryKeys.paginated(query),
    queryFn: () => TransfersApi.getPaginatedTransfers(query),
  });

  return {
    ...queryResult,
    query,
    setQuery,
    updateQuery: (updates: Partial<TransferQuery>) => {
      setQuery((previous) => ({
        ...previous,
        ...updates,
      }));
    },
    resetQuery: () => {
      setQuery({
        page: 1,
        limit: 10,
        direction: "all",
      });
    },
  };
}

export function useTransferByIdQuery(
  id: string,
  options?: Omit<
    UseQueryOptions<PatientTransfer, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<PatientTransfer, Error>({
    ...options,
    queryKey: transferQueryKeys.detail(id),
    queryFn: () => TransfersApi.getTransferById(id),
    enabled: !!id && (options?.enabled ?? true),
  });
}

export function useGetPaginatedTenantConnections(
  initialQuery?: Partial<ConnectionQuery>,
  options?: Omit<
    UseQueryOptions<PaginatedDataRes<TenantConnection>, Error>,
    "queryKey" | "queryFn"
  >,
) {
  const [query, setQuery] = useState<ConnectionQuery>({
    page: 1,
    limit: 10,
    type: "all",
    ...initialQuery,
  });

  const queryResult = useQuery<PaginatedDataRes<TenantConnection>, Error>({
    ...options,
    queryKey: transferQueryKeys.paginatedConnections(query),
    queryFn: () => TenantConnectionApi.getPaginatedConnections(query),
  });

  return {
    ...queryResult,
    query,
    setQuery,
    updateQuery: (updates: Partial<ConnectionQuery>) => {
      setQuery((previous) => ({
        ...previous,
        ...updates,
      }));
    },
    resetQuery: () => {
      setQuery({
        page: 1,
        limit: 10,
        type: "all",
      });
    },
  };
}
export function useGetPaginatedTenantWithoutConnections(
  initialQuery?: Partial<ConnectionQuery>,
  options?: Omit<
    UseQueryOptions<PaginatedDataRes<TenantConnection>, Error>,
    "queryKey" | "queryFn"
  >,
) {
  const [query, setQuery] = useState<ConnectionQuery>({
    page: 1,
    limit: 10,
    type: "all",
    ...initialQuery,
  });

  const queryResult = useQuery<PaginatedDataRes<TenantConnection>, Error>({
    ...options,
    queryKey: transferQueryKeys.paginatedWithoutConnections(query),
    queryFn: () =>
      TenantConnectionApi.getPaginatedTenantWithoutConnections(query),
  });

  return {
    ...queryResult,
    query,
    setQuery,
    updateQuery: (updates: Partial<ConnectionQuery>) => {
      setQuery((previous) => ({
        ...previous,
        ...updates,
      }));
    },
    resetQuery: () => {
      setQuery({
        page: 1,
        limit: 10,
        type: "all",
      });
    },
  };
}

export function useAcceptedTenantConnectionsQuery() {
  return useQuery<TenantConnection[], Error>({
    queryKey: transferQueryKeys.acceptedConnections(),
    queryFn: () => TenantConnectionApi.getAcceptedConnections(),
    staleTime: 30 * 1000,
  });
}

export function useAvailableTenantsDirectoryQuery(search?: string) {
  return useQuery<AvailableTenantDirectoryItem[], Error>({
    queryKey: transferQueryKeys.directory(search),
    queryFn: () => TenantConnectionApi.getAvailableDirectory(search),
    staleTime: 60 * 1000,
  });
}
