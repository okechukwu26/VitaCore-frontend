"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  PharmacyApi,
  type PharmacyStockItem,
  type PrescriptionOrder,
} from "@/lib/api/pharmacy";

export const pharmacyQueryKeys = {
  queue: (params?: any) => ["pharmacy", "dispense-queue", params] as const,
  stock: (params?: any) => ["pharmacy", "stock", params] as const,
};

export function usePharmacyQueueQuery(
  params?: { status?: string; search?: string; page?: number; limit?: number } | string,
  options?: Omit<UseQueryOptions<PrescriptionOrder[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<PrescriptionOrder[], Error>({
    queryKey: pharmacyQueryKeys.queue(params),
    queryFn: () => PharmacyApi.getPharmacyQueue(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function usePharmacyStockQuery(
  params?: { search?: string; page?: number; limit?: number } | string,
  options?: Omit<UseQueryOptions<PharmacyStockItem[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<PharmacyStockItem[], Error>({
    queryKey: pharmacyQueryKeys.stock(params),
    queryFn: () => PharmacyApi.getPharmacyStock(params),
    staleTime: 60 * 1000,
    ...options,
  });
}
