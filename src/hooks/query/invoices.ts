"use client";

import { PaginatedDataRes } from "@/interface/http";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import {
  InvoicesApi,
  type Invoice,
  type InvoiceStats,
} from "@/lib/api/invoices";

export const invoiceQueryKeys = {
  all: (params?: Record<string, any>) => ["invoices", params] as const,
  stats: () => ["invoices", "stats"] as const,
  detail: (id: string) => ["invoices", id] as const,
};

export function useInvoicesQuery(
  params?: {
    status?: string;
    patientId?: string;
    page?: number;
    limit?: number;
    search?: string;
  },
  options?: Omit<
    UseQueryOptions<PaginatedDataRes<Invoice>, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<PaginatedDataRes<Invoice>, Error>({
    queryKey: invoiceQueryKeys.all(params),
    queryFn: () => InvoicesApi.getInvoices(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useInvoiceStatsQuery(
  options?: Omit<UseQueryOptions<InvoiceStats, Error>, "queryKey" | "queryFn">,
) {
  return useQuery<InvoiceStats, Error>({
    queryKey: invoiceQueryKeys.stats(),
    queryFn: InvoicesApi.getInvoiceStats,
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useInvoiceByIdQuery(
  id: string,
  options?: Omit<UseQueryOptions<Invoice, Error>, "queryKey" | "queryFn">,
) {
  return useQuery<Invoice, Error>({
    queryKey: invoiceQueryKeys.detail(id),
    queryFn: () => InvoicesApi.getInvoiceById(id),
    enabled: Boolean(id),
    ...options,
  });
}
