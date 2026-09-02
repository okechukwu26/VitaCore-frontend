"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { RoleApi } from "@/lib/api/role";
import { Permission, Role, RolePermission } from "@/lib/api/auth";

export const roleQueryKeys = {
  all: ["roles"] as const,
  permissions: ["roles", "permissions"] as const,
};

export function useRolesQuery(
  options?: Omit<UseQueryOptions<Role[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery<Role[], Error>({
    queryKey: roleQueryKeys.all,
    queryFn: RoleApi.getRoles,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function usePermissionsQuery(
  options?: Omit<UseQueryOptions<Permission[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery<Permission[], Error>({
    queryKey: roleQueryKeys.permissions,
    queryFn: RoleApi.getPermissions,
    staleTime: 10 * 60 * 1000,
    ...options,
  });
}
