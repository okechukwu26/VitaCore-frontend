"use client";

import { Department } from "@/interface/department";
import { PaginatedDataRes } from "@/interface/http";
import { DepartmentApi } from "@/lib/api/department";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { useState } from "react";

export interface DepartmentQuery {
  page: number;
  limit: number;
  search?: string;
  status?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  locationId?: string;
}
type DepartmentStatsQueryOptions = Omit<
  UseQueryOptions<{ active: number; inActive: number }, Error>,
  "queryKey" | "queryFn"
>;

export const departmentQueryKeys = {
  all: ["departments"] as const,
  stats: ["department-stats"] as const,
  department: (id: string) => [...departmentQueryKeys.all, "slim", id],
  paginated: (query: DepartmentQuery) =>
    [...departmentQueryKeys.all, "paginated", query] as const,

  detail: (id: string) => [...departmentQueryKeys.all, "detail", id] as const,
};

type DepartmentQueryOptions = Omit<
  UseQueryOptions<PaginatedDataRes<Department>, Error>,
  "queryKey" | "queryFn"
>;

type DepartmentDetailQueryOptions = Omit<
  UseQueryOptions<Department, Error>,
  "queryKey" | "queryFn"
>;
type DepartmentDetailQueryOptionSlim = Omit<
  UseQueryOptions<Department[], Error>,
  "queryKey" | "queryFn"
>;

export function useGetPaginatedDepartment(options?: DepartmentQueryOptions) {
  const [query, setQuery] = useState<DepartmentQuery>({
    page: 1,
    limit: 10,
    locationId: "",
    search: "",
    status: true,
  });

  const queryResult = useQuery<PaginatedDataRes<Department>, Error>({
    ...options,

    queryKey: departmentQueryKeys.paginated(query),

    queryFn: () => DepartmentApi.getPaginatedDepartments(query),
  });

  return {
    ...queryResult,

    query,

    setQuery,

    updateQuery: (updates: Partial<DepartmentQuery>) => {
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

export function useGetDepartment(
  id: string,
  options?: DepartmentDetailQueryOptions,
) {
  return useQuery<Department, Error>({
    ...options,

    queryKey: departmentQueryKeys.detail(id),

    queryFn: () => DepartmentApi.getDepartment(id),

    enabled: !!id && (options?.enabled ?? true),
  });
}
export function useGetDepartmentByLocationId(
  id: string,
  options?: DepartmentDetailQueryOptionSlim,
) {
  return useQuery<Department[], Error>({
    ...options,

    queryKey: departmentQueryKeys.department(id),

    queryFn: () => DepartmentApi.getDepartmentByLocationId(id),

    enabled: !!id && (options?.enabled ?? true),
  });
}
export function useGetDepartmentStats(option?: DepartmentStatsQueryOptions) {
  return useQuery<{ active: number; inActive: number }, Error>({
    ...option,
    queryKey: departmentQueryKeys.stats,
    queryFn: () => DepartmentApi.getDepartmentStats(),
    staleTime: 5000,
  });
}

export function useDepartmentsQuery(options?: Omit<UseQueryOptions<Department[], Error>, "queryKey" | "queryFn">) {
  return useQuery<Department[], Error>({
    queryKey: departmentQueryKeys.all,
    queryFn: () => DepartmentApi.fetchDepartments(),
    staleTime: 60 * 1000,
    ...options,
  });
}
