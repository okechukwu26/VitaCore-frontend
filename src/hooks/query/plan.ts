"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { fetchPlans, type SubscriptionPlan } from "@/lib/api/plans";

export const planQueryKeys = {
  all: ["plans"] as const,
};

export function usePlansQuery(
  options?: Omit<UseQueryOptions<SubscriptionPlan[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<SubscriptionPlan[], Error>({
    queryKey: planQueryKeys.all,
    queryFn: fetchPlans,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}
