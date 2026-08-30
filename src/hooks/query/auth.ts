"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { AuthApi, type PublicTenant } from "@/lib/api/auth";

export const authQueryKeys = {
  publicTenants: ["tenants", "public"] as const,
  me: ["auth", "me"] as const,
};

export function usePublicTenantsQuery(
  options?: Omit<UseQueryOptions<PublicTenant[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<PublicTenant[], Error>({
    queryKey: authQueryKeys.publicTenants,
    queryFn: AuthApi.fetchPublicTenants,
    staleTime: 2 * 60 * 1000,
    ...options,
  });
}
