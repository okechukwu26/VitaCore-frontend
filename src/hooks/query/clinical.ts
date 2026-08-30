"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  ClinicalApi,
  type DoctorQueueItem,
  type TriageQueueItem,
} from "@/lib/api/clinical";

export const clinicalQueryKeys = {
  doctorQueue: (tenantId?: string) => ["clinical", "doctor-queue", tenantId ?? "current"] as const,
  nurseTriageQueue: (tenantId?: string) => ["clinical", "triage-queue", tenantId ?? "current"] as const,
};

export function useDoctorQueueQuery(
  tenantId?: string,
  options?: Omit<UseQueryOptions<DoctorQueueItem[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<DoctorQueueItem[], Error>({
    queryKey: clinicalQueryKeys.doctorQueue(tenantId),
    queryFn: () => ClinicalApi.getDoctorQueue(tenantId),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useNurseTriageQueueQuery(
  tenantId?: string,
  options?: Omit<UseQueryOptions<TriageQueueItem[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<TriageQueueItem[], Error>({
    queryKey: clinicalQueryKeys.nurseTriageQueue(tenantId),
    queryFn: () => ClinicalApi.getNurseTriageQueue(tenantId),
    staleTime: 30 * 1000,
    ...options,
  });
}
