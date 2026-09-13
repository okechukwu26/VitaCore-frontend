"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AdmissionsApi,
  type Admission,
  type AdmitPatientInput,
  type DischargePatientInput,
  type TransferAdmissionInput,
} from "@/lib/api/admissions";
import { getApiErrorMessage } from "@/lib/api/client";

export function useAdmitPatientMutation(
  options?: UseMutationOptions<Admission, Error, AdmitPatientInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: AdmissionsApi.admitPatient,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["admissions"] });
      queryClient.invalidateQueries({ queryKey: ["bed-occupancies"] });
      queryClient.invalidateQueries({ queryKey: ["beds"] });
      toast.success("Patient admitted successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to admit patient"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDischargePatientMutation(
  options?: UseMutationOptions<Admission, Error, DischargePatientInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: AdmissionsApi.dischargePatient,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["admissions"] });
      queryClient.invalidateQueries({ queryKey: ["bed-occupancies"] });
      queryClient.invalidateQueries({ queryKey: ["beds"] });
      toast.success("Patient discharged successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to discharge patient"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useTransferAdmissionMutation(
  options?: UseMutationOptions<Admission, Error, TransferAdmissionInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: AdmissionsApi.transferAdmission,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["admissions"] });
      queryClient.invalidateQueries({ queryKey: ["bed-occupancies"] });
      queryClient.invalidateQueries({ queryKey: ["beds"] });
      toast.success("Patient transferred to new bed");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to transfer admission"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
