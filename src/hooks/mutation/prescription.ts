"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  PrescriptionApi,
  type CreatePrescriptionInput,
  type PrescriptionRecord,
} from "@/lib/api/prescription";
import { getApiErrorMessage } from "@/lib/api/client";

export const prescriptionMutationKeys = {
  create: ["prescriptions", "create"] as const,
  update: ["prescriptions", "update"] as const,
};

export function useCreatePrescriptionMutation(
  options?: UseMutationOptions<PrescriptionRecord, Error, CreatePrescriptionInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: prescriptionMutationKeys.create,
    mutationFn: PrescriptionApi.createPrescription,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["prescriptions"] });
      queryClient.invalidateQueries({ queryKey: ["pharmacy"] });
      toast.success("e-Prescription created and routed to Pharmacy dispensary");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create prescription"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
