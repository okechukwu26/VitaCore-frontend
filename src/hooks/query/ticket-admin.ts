"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminConsoleApi, TicketApi } from "@/lib/api/ticket-admin";

export function useMyTicketsQuery(params: {
  status?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["tickets", "mine", params],
    queryFn: () => TicketApi.listMyTickets(params),
  });
}

export function useAdminTicketsQuery(params: {
  status?: string;
  type?: string;
  priority?: string;
  assigneeId?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["tickets", "admin", params],
    queryFn: () => TicketApi.listAdminTickets(params),
  });
}

export function useTicketDetailQuery(id: string) {
  return useQuery({
    queryKey: ["tickets", "detail", id],
    queryFn: () => TicketApi.getDetail(id),
    enabled: Boolean(id),
  });
}

export function useTicketNotificationsQuery(enabled = true) {
  return useQuery({
    queryKey: ["tickets", "notifications"],
    queryFn: () => TicketApi.listNotifications(),
    enabled,
    refetchInterval: 30_000,
  });
}

export function useCreateTicketMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: TicketApi.createTicket,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}

export function useReplyTicketMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { body: string; isInternal?: boolean }) =>
      TicketApi.reply(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["tickets", "detail", id] });
      void qc.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}

export function useCloseTicketMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => TicketApi.closeMine(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["tickets", "detail", id] });
      void qc.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}

export function useReopenTicketMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => TicketApi.reopenMine(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["tickets", "detail", id] });
      void qc.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}

export function useAdminUpdateTicketMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof TicketApi.adminUpdate>[1]) =>
      TicketApi.adminUpdate(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["tickets", "detail", id] });
      void qc.invalidateQueries({ queryKey: ["tickets"] });
      void qc.invalidateQueries({ queryKey: ["admin", "analytics"] });
    },
  });
}

export function useBulkUpdateTicketsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: TicketApi.bulkUpdate,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["tickets"] });
      void qc.invalidateQueries({ queryKey: ["admin", "analytics"] });
    },
  });
}

export function useAdminAnalyticsQuery(range: "7d" | "30d" | "90d") {
  return useQuery({
    queryKey: ["admin", "analytics", range],
    queryFn: () => AdminConsoleApi.getAnalytics(range),
  });
}

export function useSystemHealthQuery() {
  return useQuery({
    queryKey: ["admin", "monitoring", "health"],
    queryFn: () => AdminConsoleApi.getHealth(),
    refetchInterval: 15_000,
  });
}

export function useRequestMetricsQuery(minutes = 60) {
  return useQuery({
    queryKey: ["admin", "monitoring", "metrics", minutes],
    queryFn: () => AdminConsoleApi.getMetrics(minutes),
    refetchInterval: 15_000,
  });
}

export function useErrorLogsQuery(params: {
  resolved?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["admin", "monitoring", "errors", params],
    queryFn: () => AdminConsoleApi.listErrors(params),
    refetchInterval: 30_000,
  });
}

export function useAdminUsersQuery(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["admin", "operations", "users", params],
    queryFn: () => AdminConsoleApi.listUsers(params),
  });
}

export function useAdminAuditLogsQuery(params: {
  action?: string;
  entityType?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["admin", "operations", "audit-logs", params],
    queryFn: () => AdminConsoleApi.listAuditLogs(params),
  });
}

export function usePublicFlagsQuery(tenantId?: string) {
  return useQuery({
    queryKey: ["public-flags", tenantId],
    queryFn: () => AdminConsoleApi.getPublicFlags(tenantId),
    staleTime: 60_000,
  });
}

export function useFeatureFlagsQuery() {
  return useQuery({
    queryKey: ["admin", "operations", "feature-flags"],
    queryFn: () => AdminConsoleApi.listFeatureFlags(),
  });
}

export function useActiveAnnouncementsQuery(enabled = true, tenantId?: string) {
  return useQuery({
    queryKey: ["active-announcements", tenantId ?? ""],
    queryFn: () => AdminConsoleApi.listPublicAnnouncements(tenantId),
    enabled,
    staleTime: 60_000,
  });
}

export function useAnnouncementsAdminQuery() {
  return useQuery({
    queryKey: ["admin", "operations", "announcements"],
    queryFn: () => AdminConsoleApi.listAnnouncements(),
  });
}
