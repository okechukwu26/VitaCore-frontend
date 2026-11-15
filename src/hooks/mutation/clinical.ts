"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ClinicalApi,
  type RecordVitalsInput,
  type SignEncounterInput,
} from "@/lib/api/clinical";
import { getApiErrorMessage } from "@/lib/api/client";

export const clinicalMutationKeys = {
  recordVitals: ["clinical", "record-vitals"] as const,
  signEncounter: ["clinical", "sign-encounter"] as const,
  dispatchPatient: ["clinical", "dispatch-patient"] as const,
};

export function useRecordVitalsMutation(
  options?: UseMutationOptions<{ success: boolean; message?: string }, Error, RecordVitalsInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: clinicalMutationKeys.recordVitals,
    mutationFn: ClinicalApi.recordVitals,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["clinical"] });
      queryClient.invalidateQueries({ queryKey: ["encounters"] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Vitals recorded successfully and routed to clinician queue");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to record vitals"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useSignEncounterMutation(
  options?: UseMutationOptions<{ success: boolean; message?: string }, Error, SignEncounterInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: clinicalMutationKeys.signEncounter,
    mutationFn: ClinicalApi.signEncounter,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["clinical"] });
      queryClient.invalidateQueries({ queryKey: ["pharmacy"] });
      toast.success("SOAP consultation finalized and signed! Prescriptions routed to Pharmacy.");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to sign encounter"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDispatchPatientMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, { patientId: string; consultingRoom: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: clinicalMutationKeys.dispatchPatient,
    mutationFn: ClinicalApi.dispatchPatient,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["clinical"] });
      toast.success(`Patient dispatched to ${variables.consultingRoom}`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to dispatch patient"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
