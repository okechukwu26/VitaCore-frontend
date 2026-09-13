"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { BillingApi, type InvoiceItem } from "@/lib/api/billing";

export const billingQueryKeys = {
  invoices: (tenantId?: string) => ["billing", "invoices", tenantId ?? "current"] as const,
};

export function useBillingInvoicesQuery(
  tenantId?: string,
  options?: Omit<UseQueryOptions<InvoiceItem[], Error>, "queryKey" | "queryFn">
) {
  return useQuery<InvoiceItem[], Error>({
    queryKey: billingQueryKeys.invoices(tenantId),
    queryFn: () => BillingApi.getInvoices(tenantId),
    staleTime: 30 * 1000,
    ...options,
  });
}
