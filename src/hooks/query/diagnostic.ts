"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  DiagnosticApi,
  type LabOrderItem,
  type RadiologyOrderItem,
  type DiagnosticWorklistParams,
} from "@/lib/api/diagnostic";

export const diagnosticQueryKeys = {
  labWorklist: (params?: DiagnosticWorklistParams) =>
    ["diagnostics", "lab-worklist", params] as const,
  radiologyWorklist: (params?: DiagnosticWorklistParams) =>
    ["diagnostics", "radiology-worklist", params] as const,
  labCatalogs: (tenantId?: string) => ["diagnostics", "lab-catalogs", tenantId ?? "current"] as const,
  radiologyCatalogs: (tenantId?: string) => ["diagnostics", "radiology-catalogs", tenantId ?? "current"] as const,
};

export function useLabWorklistQuery(
  params?: string | DiagnosticWorklistParams,
  options?: Omit<UseQueryOptions<LabOrderItem[], Error>, "queryKey" | "queryFn">
) {
  const normalizedParams = typeof params === "string" ? { tenantId: params } : params;
  return useQuery<LabOrderItem[], Error>({
    queryKey: diagnosticQueryKeys.labWorklist(normalizedParams),
    queryFn: () => DiagnosticApi.getLabWorklist(normalizedParams),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useRadiologyWorklistQuery(
  params?: string | DiagnosticWorklistParams,
  options?: Omit<UseQueryOptions<RadiologyOrderItem[], Error>, "queryKey" | "queryFn">
) {
  const normalizedParams = typeof params === "string" ? { tenantId: params } : params;
  return useQuery<RadiologyOrderItem[], Error>({
    queryKey: diagnosticQueryKeys.radiologyWorklist(normalizedParams),
    queryFn: () => DiagnosticApi.getRadiologyWorklist(normalizedParams),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useLabCatalogsQuery(
  tenantId?: string,
  options?: Omit<UseQueryOptions<any[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<any[], Error>({
    queryKey: diagnosticQueryKeys.labCatalogs(tenantId),
    queryFn: () => DiagnosticApi.getLabCatalogs(tenantId),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useRadiologyCatalogsQuery(
  tenantId?: string,
  options?: Omit<UseQueryOptions<any[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<any[], Error>({
    queryKey: diagnosticQueryKeys.radiologyCatalogs(tenantId),
    queryFn: () => DiagnosticApi.getRadiologyCatalogs(tenantId),
    staleTime: 60 * 1000,
    ...options,
  });
}
