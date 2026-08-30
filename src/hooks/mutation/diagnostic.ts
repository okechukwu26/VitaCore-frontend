"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  DiagnosticApi,
  type EnterLabResultsInput,
} from "@/lib/api/diagnostic";
import { getApiErrorMessage } from "@/lib/api/client";

export const diagnosticMutationKeys = {
  enterResults: ["diagnostics", "enter-results"] as const,
  uploadScan: ["diagnostics", "upload-scan"] as const,
};

export function useEnterLabResultsMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, EnterLabResultsInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: diagnosticMutationKeys.enterResults,
    mutationFn: DiagnosticApi.enterLabResults,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostics"] });
      toast.success(`Diagnostic results authorized and released to attending physician`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to enter laboratory results"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUploadRadiologyScanMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, { orderId: string; fileUrl?: string; reportNotes?: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: diagnosticMutationKeys.uploadScan,
    mutationFn: DiagnosticApi.uploadRadiologyScan,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostics"] });
      toast.success("Radiology scan and report uploaded");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to upload radiology scan"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
