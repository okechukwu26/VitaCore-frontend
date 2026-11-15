"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  InvoicesApi,
  type Invoice,
  type CreateInvoiceInput,
  type RecordPaymentInput,
} from "@/lib/api/invoices";
import { getApiErrorMessage } from "@/lib/api/client";

export function useCreateInvoiceMutation(
  options?: UseMutationOptions<Invoice, Error, CreateInvoiceInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: InvoicesApi.createInvoice,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      const num = data.invoiceNo || data.invoiceNumber || "";
      toast.success(`Invoice ${num} created successfully`);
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

export function useRecordPaymentMutation(
  options?: UseMutationOptions<any, Error, RecordPaymentInput>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: InvoicesApi.recordPayment,
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success("Payment recorded successfully");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to record payment"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}

export function useVoidInvoiceMutation(
  id: string,
  options?: UseMutationOptions<Invoice, Error, string | undefined>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason?: string) => InvoicesApi.voidInvoice(id, reason),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success("Invoice voided");
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      toast.error(getApiErrorMessage(error, "Failed to void invoice"));
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
  });
}
