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
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  locationId?: string;
}

export const departmentQueryKeys = {
  all: ["departments"] as const,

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

export function useGetPaginatedDepartment(options?: DepartmentQueryOptions) {
  const [query, setQuery] = useState<DepartmentQuery>({
    page: 1,
    limit: 10,
    locationId: "",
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
