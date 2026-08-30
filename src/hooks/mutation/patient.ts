"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import { PatientApi, type PatientRecord } from "@/lib/api/patient";
import { patientQueryKeys } from "@/hooks/query/patient";
import { getApiErrorMessage } from "@/lib/api/client";

export const patientMutationKeys = {
  create: ["patients", "create"] as const,
  update: (id: string) => ["patients", "update", id] as const,
};

export function useCreatePatientMutation(
  options?: UseMutationOptions<PatientRecord, Error, Partial<PatientRecord>>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: patientMutationKeys.create,
    mutationFn: PatientApi.createPatient,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast.success(`Patient record created for ${data.firstName} ${data.lastName} (${data.medicalRecordNo})`);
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
