"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import { EncountersApi } from "@/lib/api/encounters";
import { getApiErrorMessage } from "@/lib/api/client";
import type {
  Encounter,
  StartEncounterInput,
  UpdateEncounterNotesInput,
  RecordEncounterVitalsInput,
  RecordEncounterDiagnosisInput,
} from "@/interface/encounter";

export function useStartEncounterMutation(
  options?: UseMutationOptions<Encounter, Error, StartEncounterInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: StartEncounterInput) => EncountersApi.startEncounter(input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["encounters"] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Consultation session started with patient");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to start consultation session"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateEncounterNotesMutation(
  id: string,
  options?: UseMutationOptions<Encounter, Error, UpdateEncounterNotesInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateEncounterNotesInput) => EncountersApi.updateNotes(id, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["encounters"] });
      toast.success("Clinical notes updated");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to update clinical notes"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCloseEncounterMutation(
  options?: UseMutationOptions<Encounter, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => EncountersApi.closeEncounter(id),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["encounters"] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Consultation session ended and completed successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to end consultation session"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useRecordEncounterVitalsMutation(
  encounterId: string,
  options?: UseMutationOptions<any, Error, RecordEncounterVitalsInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RecordEncounterVitalsInput) =>
      EncountersApi.recordVitals(encounterId, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: ["encounters", encounterId, "vitals"],
      });
      queryClient.invalidateQueries({ queryKey: ["encounters"] });
      toast.success("Vital signs recorded");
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

export function useRecordEncounterDiagnosisMutation(
  encounterId: string,
  options?: UseMutationOptions<any, Error, RecordEncounterDiagnosisInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RecordEncounterDiagnosisInput) =>
      EncountersApi.recordDiagnosis(encounterId, input),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: ["encounters", encounterId, "diagnoses"],
      });
      queryClient.invalidateQueries({ queryKey: ["encounters"] });
      toast.success("Diagnosis added");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to add diagnosis"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
