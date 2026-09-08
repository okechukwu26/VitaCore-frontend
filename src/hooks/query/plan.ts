"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  fetchPlans,
  getPlanByCurrency,
  type SubscriptionPlan,
} from "@/lib/api/plans";

export const planQueryKeys = {
  all: ["plans"] as const,
  plan: (plan: string) => ["plan", plan] as const,
};

export function usePlansQuery(
  options?: Omit<
    UseQueryOptions<SubscriptionPlan[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<SubscriptionPlan[], Error>({
    queryKey: planQueryKeys.all,
    queryFn: fetchPlans,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}
export function useGetPlanByCurrency(
  currency: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ["plan-by-currency", currency],
    queryFn: () => getPlanByCurrency(currency),
    enabled: options?.enabled ?? true,
  });
}
