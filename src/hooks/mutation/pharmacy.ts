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
  options?: UseMutationOptions<{ success: boolean }, Error, { drugName: string; quantity: number; unitCost?: number }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: pharmacyMutationKeys.restock,
    mutationFn: PharmacyApi.restockMedication,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["pharmacy", "stock"] });
      toast.success(`Inventory restocked: ${variables.quantity} units of ${variables.drugName}`);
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
