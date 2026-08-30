"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  PharmacyApi,
  type PharmacyStockItem,
  type PrescriptionOrder,
} from "@/lib/api/pharmacy";

export const pharmacyQueryKeys = {
  queue: (tenantId?: string) => ["pharmacy", "dispense-queue", tenantId ?? "current"] as const,
  stock: (tenantId?: string) => ["pharmacy", "stock", tenantId ?? "current"] as const,
};

export function usePharmacyQueueQuery(
  tenantId?: string,
  options?: Omit<UseQueryOptions<PrescriptionOrder[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<PrescriptionOrder[], Error>({
    queryKey: pharmacyQueryKeys.queue(tenantId),
    queryFn: () => PharmacyApi.getPharmacyQueue(tenantId),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function usePharmacyStockQuery(
  tenantId?: string,
  options?: Omit<UseQueryOptions<PharmacyStockItem[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<PharmacyStockItem[], Error>({
    queryKey: pharmacyQueryKeys.stock(tenantId),
    queryFn: () => PharmacyApi.getPharmacyStock(tenantId),
    staleTime: 60 * 1000,
    ...options,
  });
}
