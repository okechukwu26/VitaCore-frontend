"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  PatientApi,
  type PatientAppointment,
  type PatientLabReport,
  type PatientPrescription,
  type PatientRecord,
} from "@/lib/api/patient";

export const patientQueryKeys = {
  all: (params?: Record<string, any>) => ["patients", params] as const,
  detail: (id: string) => ["patients", id] as const,
  appointments: (patientId?: string) => ["patients", patientId ?? "me", "appointments"] as const,
  prescriptions: (patientId?: string) => ["patients", patientId ?? "me", "prescriptions"] as const,
  labResults: (patientId?: string) => ["patients", patientId ?? "me", "lab-results"] as const,
};

export function usePatientsQuery(
  params?: { search?: string; limit?: number; offset?: number },
  options?: Omit<UseQueryOptions<PatientRecord[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<PatientRecord[], Error>({
    queryKey: patientQueryKeys.all(params),
    queryFn: () => PatientApi.getPatients(params),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function usePatientByIdQuery(
  id: string,
  options?: Omit<UseQueryOptions<PatientRecord, Error>, "queryKey" | "queryFn">
) {
  return useQuery<PatientRecord, Error>({
    queryKey: patientQueryKeys.detail(id),
    queryFn: () => PatientApi.getPatientById(id),
    enabled: Boolean(id),
    ...options,
  });
}

export function usePatientAppointmentsQuery(
  patientId?: string,
  options?: Omit<UseQueryOptions<PatientAppointment[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<PatientAppointment[], Error>({
    queryKey: patientQueryKeys.appointments(patientId),
    queryFn: () => PatientApi.getPatientAppointments(patientId),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function usePatientPrescriptionsQuery(
  patientId?: string,
  options?: Omit<UseQueryOptions<PatientPrescription[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<PatientPrescription[], Error>({
    queryKey: patientQueryKeys.prescriptions(patientId),
    queryFn: () => PatientApi.getPatientPrescriptions(patientId),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function usePatientLabResultsQuery(
  patientId?: string,
  options?: Omit<UseQueryOptions<PatientLabReport[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<PatientLabReport[], Error>({
    queryKey: patientQueryKeys.labResults(patientId),
    queryFn: () => PatientApi.getPatientLabResults(patientId),
    staleTime: 60 * 1000,
    ...options,
  });
}
