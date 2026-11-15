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
  createLabOrder: ["diagnostics", "create-lab-order"] as const,
  createRadiologyOrder: ["diagnostics", "create-radiology-order"] as const,
  createLabCatalog: ["diagnostics", "create-lab-catalog"] as const,
  createRadiologyCatalog: ["diagnostics", "create-radiology-catalog"] as const,
};

export function useCreateLabCatalogMutation(
  options?: UseMutationOptions<any, Error, { code: string; name: string; category?: string; specimenType?: string; price?: number; turnaroundTimeMinutes?: number }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: diagnosticMutationKeys.createLabCatalog,
    mutationFn: DiagnosticApi.createLabCatalog,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostics"] });
      toast.success(`Lab catalog "${variables.name}" created successfully`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create lab catalog item"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCreateRadiologyCatalogMutation(
  options?: UseMutationOptions<any, Error, { code: string; name: string; modality?: string; description?: string; price?: number }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: diagnosticMutationKeys.createRadiologyCatalog,
    mutationFn: DiagnosticApi.createRadiologyCatalog,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostics"] });
      toast.success(`Radiology catalog "${variables.name}" created successfully`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create radiology catalog item"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCreateLabOrderMutation(
  options?: UseMutationOptions<any, Error, { encounterId: string; locationId?: string; notes?: string; testCatalogIds: string[] }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: diagnosticMutationKeys.createLabOrder,
    mutationFn: DiagnosticApi.createLabOrder,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostics"] });
      toast.success("Lab investigation requisition submitted successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create lab order"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCreateRadiologyOrderMutation(
  options?: UseMutationOptions<any, Error, { encounterId: string; locationId?: string; notes?: string; testCatalogIds: string[] }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: diagnosticMutationKeys.createRadiologyOrder,
    mutationFn: DiagnosticApi.createRadiologyOrder,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostics"] });
      toast.success("Radiology imaging requisition placed successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create radiology order"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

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
  options?: UseMutationOptions<{ success: boolean }, Error, import("@/lib/api/diagnostic").UploadRadiologyScanInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: diagnosticMutationKeys.uploadScan,
    mutationFn: DiagnosticApi.uploadRadiologyScan,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostics"] });
      toast.success("Radiology scan and report authorized & saved");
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

export function useUpdateLabStatusMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, { itemId: string; status: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, status }) => DiagnosticApi.updateLabItemStatus(itemId, status),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostics"] });
      toast.success(`Lab sample status updated to ${variables.status}`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to update lab sample status"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useUpdateRadiologyStatusMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, { itemId: string; status: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, status }) => DiagnosticApi.updateRadiologyItemStatus(itemId, status),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["diagnostics"] });
      toast.success(`Radiology exam status updated to ${variables.status}`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to update radiology exam status"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
