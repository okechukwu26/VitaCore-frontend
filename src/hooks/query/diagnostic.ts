"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  DiagnosticApi,
  type LabOrderItem,
  type RadiologyOrderItem,
} from "@/lib/api/diagnostic";

export const diagnosticQueryKeys = {
  labWorklist: (tenantId?: string) => ["diagnostics", "lab-worklist", tenantId ?? "current"] as const,
  radiologyWorklist: (tenantId?: string) => ["diagnostics", "radiology-worklist", tenantId ?? "current"] as const,
};

export function useLabWorklistQuery(
  tenantId?: string,
  options?: Omit<UseQueryOptions<LabOrderItem[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<LabOrderItem[], Error>({
    queryKey: diagnosticQueryKeys.labWorklist(tenantId),
    queryFn: () => DiagnosticApi.getLabWorklist(tenantId),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useRadiologyWorklistQuery(
  tenantId?: string,
  options?: Omit<UseQueryOptions<RadiologyOrderItem[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<RadiologyOrderItem[], Error>({
    queryKey: diagnosticQueryKeys.radiologyWorklist(tenantId),
    queryFn: () => DiagnosticApi.getRadiologyWorklist(tenantId),
    staleTime: 30 * 1000,
    ...options,
  });
}
