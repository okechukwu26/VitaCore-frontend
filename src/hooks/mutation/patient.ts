"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import { IPatientCreateRecord, PatientApi, type CreatePatientInput, type PatientRecord, type PatientStatus } from "@/lib/api/patient";
import { patientQueryKeys } from "@/hooks/query/patient";
import { getApiErrorMessage } from "@/lib/api/client";

export const patientMutationKeys = {
  create: ["patients", "create"] as const,
  update: (id: string) => ["patients", "update", id] as const,
  status: (id: string) => ["patients", "status", id] as const,
  delete: (id: string) => ["patients", "delete", id] as const,
};

export function useCreatePatientMutation(
  options?: UseMutationOptions<IPatientCreateRecord, Error, CreatePatientInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: patientMutationKeys.create,
    mutationFn: PatientApi.createPatient,
    ...options,
    onSuccess: (data, variables, context) => {

      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast.success(`Patient record created for ${data.patient.firstName} ${data.patient.lastName} (${data.patient.medicalRecordNo})`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create patient record"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdatePatientMutation(
  id: string,
  options?: UseMutationOptions<PatientRecord, Error, Partial<PatientRecord>>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: patientMutationKeys.update(id),
    mutationFn: (input: Partial<PatientRecord>) => PatientApi.updatePatient(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast.success("Patient details updated");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to update patient"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdatePatientStatusMutation(
  id: string,
  options?: UseMutationOptions<PatientRecord, Error, Exclude<PatientStatus, "TRANSFERRED_OUT">>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: patientMutationKeys.status(id),
    mutationFn: (status: Exclude<PatientStatus, "TRANSFERRED_OUT">) =>
      PatientApi.changePatientStatus(id, status),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: patientQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast.success(`Patient status updated to ${variables}`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to change patient status"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDeletePatientMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => PatientApi.deletePatient(id),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast.success("Patient record removed");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to delete patient record"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
