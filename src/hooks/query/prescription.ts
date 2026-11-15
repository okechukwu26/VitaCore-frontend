"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  PrescriptionApi,
  type PrescriptionRecord,
} from "@/lib/api/prescription";

export const prescriptionQueryKeys = {
  all: (tenantId?: string) => ["prescriptions", tenantId ?? "current"] as const,
  list: (params?: Record<string, any>) => ["prescriptions", "list", params] as const,
  byEncounter: (encounterId: string) => ["prescriptions", "encounter", encounterId] as const,
};

export function usePrescriptionsQuery(
  params?: {
    encounterId?: string;
    status?: "ACTIVE" | "COMPLETED" | "CANCELLED";
    search?: string;
    page?: number;
    limit?: number;
    tenantId?: string;
  },
  options?: Omit<UseQueryOptions<{ items: PrescriptionRecord[]; total: number }, Error>, "queryKey" | "queryFn">
) {
  return useQuery<{ items: PrescriptionRecord[]; total: number }, Error>({
    queryKey: prescriptionQueryKeys.list(params),
    queryFn: () => PrescriptionApi.getPrescriptions(params),
    staleTime: 30 * 1000,
    ...options,
  });
}
