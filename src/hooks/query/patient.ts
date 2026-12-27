"use client";

import { useState } from "react";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { PaginatedDataRes } from "@/interface/http";
import {
  PatientApi,
  type PatientAppointment,
  type PatientLabReport,
  type PatientPrescription,
  type PatientRecord,
} from "@/lib/api/patient";

export interface PatientQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  gender?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const patientQueryKeys = {
  all: ["patients"] as const,
  paginated: (query: PatientQuery) =>
    [...patientQueryKeys.all, "paginated", query] as const,

  detail: (id: string) => [...patientQueryKeys.all, "detail", id] as const,

  appointments: (patientId?: string) =>
    [...patientQueryKeys.all, patientId ?? "me", "appointments"] as const,
  prescriptions: (patientId?: string) =>
    [...patientQueryKeys.all, patientId ?? "me", "prescriptions"] as const,
  labResults: (patientId?: string) =>
    [...patientQueryKeys.all, patientId ?? "me", "lab-results"] as const,
  portalProfile: () => [...patientQueryKeys.all, "portal-profile"] as const,
  billingSummary: () => [...patientQueryKeys.all, "billing-summary"] as const,
};

type PatientPaginatedQueryOptions = Omit<
  UseQueryOptions<PaginatedDataRes<PatientRecord>, Error>,
  "queryKey" | "queryFn"
>;
type PatientDetailQueryOptions = Omit<
  UseQueryOptions<PatientRecord, Error>,
  "queryKey" | "queryFn"
>;
type PatientAppointmentsQueryOptions = Omit<
  UseQueryOptions<PatientAppointment[], Error>,
  "queryKey" | "queryFn"
>;
type PatientPrescriptionsQueryOptions = Omit<
  UseQueryOptions<PatientPrescription[], Error>,
  "queryKey" | "queryFn"
>;
type PatientLabResultsQueryOptions = Omit<
  UseQueryOptions<PatientLabReport[], Error>,
  "queryKey" | "queryFn"
>;

export function useGetPaginatedPatients(
  options?: PatientPaginatedQueryOptions,
) {
  const [query, setQuery] = useState<PatientQuery>({
    page: 1,
    limit: 10,
    search: "",
    status: "ACTIVE",
  });

  const queryResult = useQuery<PaginatedDataRes<PatientRecord>, Error>({
    ...options,

    queryKey: patientQueryKeys.paginated(query),

    queryFn: () => PatientApi.getPaginatedPatients(query),
  });

  return {
    ...queryResult,

    query,

    setQuery,

    updateQuery: (updates: Partial<PatientQuery>) => {
      setQuery((previous) => ({
        ...previous,
        ...updates,
      }));
    },

    resetQuery: () => {
      setQuery({
        page: 1,
        limit: 10,
      });
    },
  };
}
export function usePatientsQuery(
  params?: { search?: string; limit?: number; offset?: number },
  options?: Omit<
    UseQueryOptions<PatientRecord[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<PatientRecord[], Error>({
    queryKey: patientQueryKeys.all,
    queryFn: () => PatientApi.getPatients(params),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function usePatientByIdQuery(
  id: string,
  options?: PatientDetailQueryOptions,
) {
  return useQuery<PatientRecord, Error>({
    ...options,

    queryKey: patientQueryKeys.detail(id),

    queryFn: () => PatientApi.getPatientById(id),

    enabled: !!id && (options?.enabled ?? true),
  });
}

export function usePatientAppointmentsQuery(
  patientId?: string,
  options?: PatientAppointmentsQueryOptions,
) {
  return useQuery<PatientAppointment[], Error>({
    ...options,
    queryKey: patientQueryKeys.appointments(patientId),
    queryFn: () => PatientApi.getPatientAppointments(patientId),
    staleTime: 60 * 1000,
  });
}

export function usePatientPortalProfileQuery() {
  return useQuery({
    queryKey: patientQueryKeys.portalProfile(),
    queryFn: PatientApi.getPortalProfile,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePatientBillingSummaryQuery() {
  return useQuery({
    queryKey: patientQueryKeys.billingSummary(),
    queryFn: PatientApi.getBillingSummary,
    staleTime: 60 * 1000,
  });
}

export function useRequestPatientAppointmentChangeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, ...input }: { appointmentId: string; proposedAt: string; durationMinutes?: number; message?: string }) =>
      PatientApi.requestAppointmentChange(appointmentId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.all });
      toast.success("Your new appointment time has been sent for review");
    },
  });
}

export function useCancelPatientAppointmentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, reason }: { appointmentId: string; reason?: string }) =>
      PatientApi.cancelPortalAppointment(appointmentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.all });
      toast.success("Appointment cancelled");
    },
  });
}

export function useRespondToPatientAppointmentChangeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, requestId, ...input }: {
      appointmentId: string;
      requestId: string;
      accept: boolean;
      message?: string;
    }) => PatientApi.respondToAppointmentChange(appointmentId, requestId, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.all });
      toast.success(variables.accept ? "New appointment time accepted" : "New appointment time declined");
    },
  });
}

export function usePatientPrescriptionsQuery(
  patientId?: string,
  options?: PatientPrescriptionsQueryOptions,
) {
  return useQuery<PatientPrescription[], Error>({
    ...options,
    queryKey: patientQueryKeys.prescriptions(patientId),
    queryFn: () => PatientApi.getPatientPrescriptions(patientId),
    staleTime: 60 * 1000,
  });
}

export function usePatientLabResultsQuery(
  patientId?: string,
  options?: PatientLabResultsQueryOptions,
) {
  return useQuery<PatientLabReport[], Error>({
    ...options,
    queryKey: patientQueryKeys.labResults(patientId),
    queryFn: () => PatientApi.getPatientLabResults(patientId),
    staleTime: 60 * 1000,
  });
}

export function usePatientPrivacyQuery() {
  return useQuery({
    queryKey: ["patient-portal", "privacy"],
    queryFn: () => PatientApi.getPatientPrivacy(),
    staleTime: 60 * 1000,
  });
}

export function useSubmitPatientDsrMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      type: "ACCESS" | "RECTIFICATION" | "RESTRICTION" | "ERASURE";
      details?: string;
    }) => PatientApi.submitPatientDsr(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patient-portal", "privacy"] });
      toast.success("Privacy request submitted");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to submit privacy request");
    },
  });
}
