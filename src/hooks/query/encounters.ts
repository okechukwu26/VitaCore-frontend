"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { EncountersApi } from "@/lib/api/encounters";
import type {
  Encounter,
  VitalSignRecord,
  DiagnosisRecord,
  GetEncountersQuery,
  EncountersListResponse,
} from "@/interface/encounter";

export const encounterQueryKeys = {
  all: ["encounters"] as const,
  list: (query?: GetEncountersQuery) => ["encounters", "list", query] as const,
  detail: (id: string) => ["encounters", "detail", id] as const,
  byAppointment: (appointmentId: string) =>
    ["encounters", "by-appointment", appointmentId] as const,
  patient: (patientId: string) =>
    ["encounters", "patient", patientId] as const,
  vitals: (encounterId: string) =>
    ["encounters", encounterId, "vitals"] as const,
  diagnoses: (encounterId: string) =>
    ["encounters", encounterId, "diagnoses"] as const,
};

export function useEncountersQuery(
  query?: GetEncountersQuery,
  options?: Omit<UseQueryOptions<EncountersListResponse, Error>, "queryKey" | "queryFn">
) {
  return useQuery<EncountersListResponse, Error>({
    queryKey: encounterQueryKeys.list(query),
    queryFn: () => EncountersApi.getEncounters(query),
    staleTime: 15 * 1000,
    ...options,
  });
}

export function useEncounterQuery(
  id?: string,
  options?: Omit<UseQueryOptions<Encounter, Error>, "queryKey" | "queryFn">
) {
  return useQuery<Encounter, Error>({
    queryKey: encounterQueryKeys.detail(id ?? ""),
    queryFn: () => EncountersApi.getEncounter(id!),
    enabled: Boolean(id),
    staleTime: 10 * 1000,
    ...options,
  });
}

export function useEncounterByAppointmentQuery(
  appointmentId?: string,
  options?: Omit<UseQueryOptions<Encounter | null, Error>, "queryKey" | "queryFn">
) {
  return useQuery<Encounter | null, Error>({
    queryKey: encounterQueryKeys.byAppointment(appointmentId ?? ""),
    queryFn: () => EncountersApi.getEncounterByAppointmentId(appointmentId!),
    enabled: Boolean(appointmentId),
    staleTime: 10 * 1000,
    ...options,
  });
}

export function usePatientEncountersQuery(
  patientId?: string,
  options?: Omit<UseQueryOptions<Encounter[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<Encounter[], Error>({
    queryKey: encounterQueryKeys.patient(patientId ?? ""),
    queryFn: () => EncountersApi.getPatientEncounters(patientId!),
    enabled: Boolean(patientId),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useEncounterVitalsQuery(
  encounterId?: string,
  options?: Omit<UseQueryOptions<VitalSignRecord[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<VitalSignRecord[], Error>({
    queryKey: encounterQueryKeys.vitals(encounterId ?? ""),
    queryFn: () => EncountersApi.getVitals(encounterId!),
    enabled: Boolean(encounterId),
    staleTime: 10 * 1000,
    ...options,
  });
}

export function useEncounterDiagnosesQuery(
  encounterId?: string,
  options?: Omit<UseQueryOptions<DiagnosisRecord[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<DiagnosisRecord[], Error>({
    queryKey: encounterQueryKeys.diagnoses(encounterId ?? ""),
    queryFn: () => EncountersApi.getDiagnoses(encounterId!),
    enabled: Boolean(encounterId),
    staleTime: 10 * 1000,
    ...options,
  });
}
