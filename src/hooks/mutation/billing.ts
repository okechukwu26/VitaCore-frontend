"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BillingApi,
  type CollectPaymentInput,
  type InvoiceItem,
} from "@/lib/api/billing";
import { getApiErrorMessage } from "@/lib/api/client";

export const billingMutationKeys = {
  collectPayment: ["billing", "collect-payment"] as const,
  createInvoice: ["billing", "create-invoice"] as const,
};

export function useCollectPaymentMutation(
  options?: UseMutationOptions<{ success: boolean; receiptNumber: string }, Error, CollectPaymentInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: billingMutationKeys.collectPayment,
    mutationFn: BillingApi.collectPayment,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["billing"] });
      toast.success(`Payment of ${variables.amount} processed. Receipt ${data.receiptNumber} issued`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to collect payment"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useCreateBillingInvoiceMutation(
  options?: UseMutationOptions<InvoiceItem, Error, { patientId: string; items: Array<{ description: string; amount: number }> }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: billingMutationKeys.createInvoice,
    mutationFn: BillingApi.createInvoice,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["billing"] });
      toast.success(`Invoice ${data.id} created`);
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to create invoice"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
