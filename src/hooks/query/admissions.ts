"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { AdmissionsApi, type Admission } from "@/lib/api/admissions";

export const admissionQueryKeys = {
  all: (params?: Record<string, any>) => ["admissions", params] as const,
  active: () => ["admissions", "active"] as const,
  detail: (id: string) => ["admissions", id] as const,
};

export function useAdmissionsQuery(
  params?: { status?: string; patientId?: string },
  options?: Omit<UseQueryOptions<Admission[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<Admission[], Error>({
    queryKey: admissionQueryKeys.all(params),
    queryFn: () => AdmissionsApi.getAdmissions(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useActiveAdmissionsQuery(
  options?: Omit<UseQueryOptions<Admission[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<Admission[], Error>({
    queryKey: admissionQueryKeys.active(),
    queryFn: AdmissionsApi.getActiveAdmissions,
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useAdmissionByIdQuery(
  id: string,
  options?: Omit<UseQueryOptions<Admission, Error>, "queryKey" | "queryFn">
) {
  return useQuery<Admission, Error>({
    queryKey: admissionQueryKeys.detail(id),
    queryFn: () => AdmissionsApi.getAdmissionById(id),
    enabled: Boolean(id),
    ...options,
  });
}
