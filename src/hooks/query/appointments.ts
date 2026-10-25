"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { useState } from "react";
import {
  AppointmentsApi,
  type Appointment,
  type AppointmentQuery,
} from "@/lib/api/appointments";
import type { AppointmentChangeRequest } from "@/interface/appointment";
import type { PaginatedDataRes } from "@/interface/http";

export const appointmentQueryKeys = {
  all: ["appointments"] as const,
  list: (params?: Record<string, any>) =>
    ["appointments", "list", params] as const,
  paginated: (query: AppointmentQuery) =>
    ["appointments", "paginated", query] as const,
  queue: (params?: Record<string, any>) =>
    ["appointments", "queue", params] as const,
  detail: (id: string) => ["appointments", "detail", id] as const,
  changeRequests: (id: string) =>
    ["appointments", "change-requests", id] as const,
};

export type AppointmentPaginatedQueryOptions = Omit<
  UseQueryOptions<PaginatedDataRes<Appointment>, Error>,
  "queryKey" | "queryFn"
>;

export function useGetPaginatedAppointments(
  options?: AppointmentPaginatedQueryOptions,
  initialQuery?: Partial<AppointmentQuery>,
) {
  const [query, setQuery] = useState<AppointmentQuery>({
    page: 1,
    limit: 10,
    search: "",
    status: "ALL",
    ...initialQuery,
  });

  const queryResult = useQuery<PaginatedDataRes<Appointment>, Error>({
    ...options,
    queryKey: appointmentQueryKeys.paginated(query),
    queryFn: () => AppointmentsApi.getPaginatedAppointments(query),
    staleTime: 30 * 1000,
  });

  return {
    ...queryResult,
    query,
    setQuery,
    updateQuery: (updates: Partial<AppointmentQuery>) => {
      setQuery((previous) => ({
        ...previous,
        ...updates,
        // Reset page to 1 when changing filters, unless page was explicitly updated
        page: updates.page !== undefined ? updates.page : 1,
      }));
    },
    resetQuery: () => {
      setQuery({
        page: 1,
        limit: 10,
        search: "",
        status: "ALL",
      });
    },
  };
}

export function useAppointmentChangeRequestsQuery(
  id?: string,
  isAssignedClinician?: boolean,
) {
  return useQuery<AppointmentChangeRequest[], Error>({
    queryKey: appointmentQueryKeys.changeRequests(id ?? ""),
    queryFn: () => AppointmentsApi.getChangeRequests(id!),
    enabled: Boolean(id) && Boolean(isAssignedClinician),
  });
}

export function useAppointmentsQuery(
  params?: {
    locationId?: string;
    departmentId?: string;
    clinicianId?: string;
    status?: string;
    from?: string;
    to?: string;
  },
  options?: Omit<UseQueryOptions<Appointment[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery<Appointment[], Error>({
    queryKey: appointmentQueryKeys.list(params),
    queryFn: () => AppointmentsApi.getAppointments(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useQueueQuery(
  params?: { locationId?: string; departmentId?: string; status?: string },
  options?: Omit<UseQueryOptions<Appointment[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery<Appointment[], Error>({
    queryKey: appointmentQueryKeys.queue(params),
    queryFn: () => AppointmentsApi.getQueue(params),
    staleTime: 15 * 1000,
    refetchInterval: 20 * 1000, // Live queue poll
    ...options,
  });
}
