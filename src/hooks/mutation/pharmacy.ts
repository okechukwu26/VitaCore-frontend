"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import { PharmacyApi } from "@/lib/api/pharmacy";
import { getApiErrorMessage } from "@/lib/api/client";

export const pharmacyMutationKeys = {
  dispense: ["pharmacy", "dispense"] as const,
  restock: ["pharmacy", "restock"] as const,
};

export function useDispensePrescriptionMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, { prescriptionId: string; patientName?: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: pharmacyMutationKeys.dispense,
    mutationFn: PharmacyApi.dispensePrescription,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["pharmacy"] });
      toast.success(`Prescription ${variables.prescriptionId} verified and dispensed`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to dispense medication"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useRestockMedicationMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, { inventoryItemId: string; quantity: number; reason?: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: pharmacyMutationKeys.restock,
    mutationFn: PharmacyApi.restockMedication,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["pharmacy", "stock"] });
      toast.success(`Inventory item restocked: ${variables.quantity} units added`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to restock medication"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCancelPrescriptionMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, { prescriptionId: string; reason?: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PharmacyApi.cancelPrescription,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["pharmacy"] });
      toast.success(`Prescription ${variables.prescriptionId} cancelled`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to cancel prescription"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useDirectDispenseMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, { inventoryItemId: string; quantity: number; notes?: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PharmacyApi.directDispense,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["pharmacy"] });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      toast.success(`Medication dispensed (${variables.quantity} units)`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to dispense medication"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

