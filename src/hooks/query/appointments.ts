"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { AppointmentsApi, type Appointment } from "@/lib/api/appointments";

export const appointmentQueryKeys = {
  all: (params?: Record<string, any>) => ["appointments", params] as const,
  queue: (params?: Record<string, any>) => ["appointments", "queue", params] as const,
};

export function useAppointmentsQuery(
  params?: {
    locationId?: string;
    departmentId?: string;
    clinicianId?: string;
    status?: string;
    from?: string;
    to?: string;
  },
  options?: Omit<UseQueryOptions<Appointment[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<Appointment[], Error>({
    queryKey: appointmentQueryKeys.all(params),
    queryFn: () => AppointmentsApi.getAppointments(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useQueueQuery(
  params?: { locationId?: string; departmentId?: string; status?: string },
  options?: Omit<UseQueryOptions<Appointment[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<Appointment[], Error>({
    queryKey: appointmentQueryKeys.queue(params),
    queryFn: () => AppointmentsApi.getQueue(params),
    staleTime: 15 * 1000,
    refetchInterval: 20 * 1000, // Live queue poll
    ...options,
  });
}
