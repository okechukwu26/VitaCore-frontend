import { apiClient, unwrapApiResponse } from "./client";
import { buildQueryString } from "./queryBuilder";

export type TicketType =
  | "BUG"
  | "COMPLAINT"
  | "FEATURE_REQUEST"
  | "IMPROVEMENT"
  | "OTHER";

export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "WAITING_ON_USER"
  | "RESOLVED"
  | "CLOSED";

export interface TicketUserSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileUrl?: string | null;
}

export interface TicketTag {
  id: string;
  name: string;
  color: string | null;
}

export interface TicketListItem {
  id: string;
  ticketNo: string;
  title: string;
  type: TicketType;
  priority: TicketPriority;
  status: TicketStatus;
  containsPotentialPii: boolean;
  piiFlagReason: string | null;
  firstRespondedAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: TicketUserSummary;
  assignee: TicketUserSummary | null;
  _count: { comments: number; attachments: number };
  tags: Array<{ tag: TicketTag }>;
}

export interface TicketDetail {
  id: string;
  tenantId: string;
  ticketNo: string;
  authorId: string;
  assigneeId: string | null;
  title: string;
  description: string;
  type: TicketType;
  priority: TicketPriority;
  status: TicketStatus;
  containsPotentialPii: boolean;
  piiFlagReason: string | null;
  firstRespondedAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: TicketUserSummary;
  assignee: TicketUserSummary | null;
  attachments: Array<{
    id: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    url: string;
    createdAt: string;
  }>;
  comments: Array<{
    id: string;
    body: string;
    isInternal: boolean;
    createdAt: string;
    author: TicketUserSummary;
  }>;
  tags: TicketTag[];
}

export interface PaginatedPayload<T> {
  total: number;
  totalInDb: number;
  totalPages: number;
  result: T[];
}

export interface InAppNotification {
  id: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  metadata?: {
    ticketId?: string;
    ticketNo?: string;
    status?: string;
  } | null;
}

export interface AdminAnalyticsResponse {
  range: "7d" | "30d" | "90d";
  kpis: {
    totalUsers: number;
    newUsers7d: number;
    newUsers30d: number;
    activeUsersToday: number;
    openTickets: number;
    avgFirstResponseMinutes: number;
    avgResolutionMinutes: number;
  };
  charts: {
    signupsOverTime: Array<{ date: string; count: number }>;
    ticketsCreatedVsResolved: Array<{
      date: string;
      created: number;
      resolved: number;
    }>;
    ticketsByType: Array<{ type: TicketType; count: number }>;
    ticketsByStatus: Array<{ status: TicketStatus; count: number }>;
  };
}

export interface SystemHealthSnapshot {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  uptimeSeconds: number;
  nodeVersion: string;
  appVersion: string;
  environment: string;
  database: { status: "up" | "down"; latencyMs: number };
  redis: { status: "up" | "down"; latencyMs: number };
  memory: { rssMb: number; heapUsedMb: number; heapTotalMb: number };
  cpu: { loadAvg1m: number; userMs: number; systemMs: number };
}

export interface RequestMetricsResponse {
  windowMinutes: number;
  summary: {
    totalRequests: number;
    totalErrors: number;
    requestsPerMinute: number;
    errorRate: number;
    p50LatencyMs: number;
    p95LatencyMs: number;
  };
  series: Array<{
    bucketStart: string;
    requests: number;
    errors: number;
    p50Ms: number;
    p95Ms: number;
  }>;
  slowestRoutes: Array<{
    method: string;
    route: string;
    requests: number;
    errors: number;
    avgDurationMs: number;
    p95Ms: number;
    maxDurationMs: number;
  }>;
}

export interface ErrorLogItem {
  id: string;
  method: string;
  route: string;
  statusCode: number;
  message: string;
  stack: string | null;
  sanitizedBody: unknown;
  requestId: string | null;
  resolved: boolean;
  resolvedAt: string | null;
  createdAt: string;
  user?: { id: string; firstName: string; lastName: string; email: string } | null;
  tenant?: { id: string; name: string; slug: string } | null;
}

export interface FeatureFlagItem {
  id: string;
  tenantId: string | null;
  scope: string;
  key: string;
  name: string;
  description: string | null;
  enabled: boolean;
  updatedAt: string;
}

export interface AnnouncementItem {
  id: string;
  tenantId: string | null;
  title: string;
  message: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  startsAt: string;
  endsAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface TenantMemberItem {
  id: string;
  type: string;
  status: "INVITED" | "ACTIVE" | "SUSPENDED" | "DEACTIVATED";
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileUrl?: string | null;
    status: string;
    lastLoginAt: string | null;
    mfaEnabled: boolean;
  };
  roles: Array<{
    locationId: string | null;
    role: { id: string; name: string; code: string | null };
  }>;
  _count: { sessions: number };
}

export interface AdminAuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string | null;
  before: unknown;
  after: unknown;
  createdAt: string;
  actorUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
}

export const TicketApi = {
  createTicket(input: {
    title: string;
    description: string;
    type: TicketType;
    priority: "LOW" | "MEDIUM" | "HIGH";
    attachments?: Array<{
      fileName: string;
      mimeType: string;
      sizeBytes: number;
      url: string;
      storageKey?: string;
    }>;
  }) {
    return unwrapApiResponse<TicketDetail>(apiClient.post("/tickets", input));
  },

  listMyTickets(params: { status?: string; page?: number; limit?: number }) {
    const qs = buildQueryString(params);
    return unwrapApiResponse<PaginatedPayload<TicketListItem>>(
      apiClient.get(`/tickets/mine${qs}`),
    );
  },

  listAdminTickets(params: {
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
    const qs = buildQueryString(params);
    return unwrapApiResponse<PaginatedPayload<TicketListItem>>(
      apiClient.get(`/tickets/admin${qs}`),
    );
  },

  getDetail(id: string) {
    return unwrapApiResponse<TicketDetail>(apiClient.get(`/tickets/${id}`));
  },

  reply(id: string, input: { body: string; isInternal?: boolean }) {
    return unwrapApiResponse<{ id: string; ticketId: string; isInternal: boolean }>(
      apiClient.post(`/tickets/${id}/replies`, input),
    );
  },

  closeMine(id: string) {
    return unwrapApiResponse<TicketDetail>(
      apiClient.patch(`/tickets/${id}/close`),
    );
  },

  reopenMine(id: string) {
    return unwrapApiResponse<TicketDetail>(
      apiClient.patch(`/tickets/${id}/reopen`),
    );
  },

  adminUpdate(
    id: string,
    input: {
      status?: TicketStatus;
      priority?: TicketPriority;
      assigneeId?: string | null;
      tags?: string[];
    },
  ) {
    return unwrapApiResponse<TicketDetail>(
      apiClient.patch(`/tickets/${id}/admin`, input),
    );
  },

  bulkUpdate(input: {
    ticketIds: string[];
    status?: TicketStatus;
    assigneeId?: string | null;
  }) {
    return unwrapApiResponse<{ updatedCount: number }>(
      apiClient.patch("/tickets/admin/bulk", input),
    );
  },

  listNotifications() {
    return unwrapApiResponse<InAppNotification[]>(
      apiClient.get("/tickets/notifications"),
    );
  },

  markNotificationRead(id: string) {
    return unwrapApiResponse<{ id: string; isRead: boolean }>(
      apiClient.patch(`/tickets/notifications/${id}/read`),
    );
  },
};

export const AdminConsoleApi = {
  getAnalytics(range: "7d" | "30d" | "90d" = "30d") {
    return unwrapApiResponse<AdminAnalyticsResponse>(
      apiClient.get(`/admin/analytics?range=${range}`),
    );
  },

  getHealth() {
    return unwrapApiResponse<SystemHealthSnapshot>(
      apiClient.get("/admin/monitoring/health"),
    );
  },

  getMetrics(minutes = 60) {
    return unwrapApiResponse<RequestMetricsResponse>(
      apiClient.get(`/admin/monitoring/metrics?minutes=${minutes}`),
    );
  },

  cleanupMetrics(retentionDays = 14) {
    return unwrapApiResponse<{ deletedCount: number; retentionDays: number }>(
      apiClient.post("/admin/monitoring/metrics/cleanup", { retentionDays }),
    );
  },

  listErrors(params: {
    resolved?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const qs = buildQueryString(params);
    return unwrapApiResponse<PaginatedPayload<ErrorLogItem>>(
      apiClient.get(`/admin/monitoring/errors${qs}`),
    );
  },

  toggleErrorResolved(id: string, resolved: boolean) {
    return unwrapApiResponse<ErrorLogItem>(
      apiClient.patch(`/admin/monitoring/errors/${id}/resolve`, { resolved }),
    );
  },

  listUsers(params: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const qs = buildQueryString(params);
    return unwrapApiResponse<PaginatedPayload<TenantMemberItem>>(
      apiClient.get(`/admin/operations/users${qs}`),
    );
  },

  suspendUser(membershipId: string) {
    return unwrapApiResponse(
      apiClient.patch(`/admin/operations/users/${membershipId}/suspend`),
    );
  },

  reactivateUser(membershipId: string) {
    return unwrapApiResponse(
      apiClient.patch(`/admin/operations/users/${membershipId}/reactivate`),
    );
  },

  forceLogoutUser(membershipId: string) {
    return unwrapApiResponse<{ revokedSessions: number }>(
      apiClient.post(`/admin/operations/users/${membershipId}/force-logout`),
    );
  },

  listAuditLogs(params: {
    action?: string;
    entityType?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const qs = buildQueryString(params);
    return unwrapApiResponse<PaginatedPayload<AdminAuditLogItem>>(
      apiClient.get(`/admin/operations/audit-logs${qs}`),
    );
  },

  getPublicFlags(tenantId?: string) {
    const qs = tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : "";
    return unwrapApiResponse<{
      flags: Record<string, boolean>;
      maintenanceMode: boolean;
    }>(apiClient.get(`/admin/operations/public/flags${qs}`));
  },

  listFeatureFlags() {
    return unwrapApiResponse<FeatureFlagItem[]>(
      apiClient.get("/admin/operations/feature-flags"),
    );
  },

  toggleFeatureFlag(
    key: string,
    input: { enabled: boolean; scope: "TENANT" | "PLATFORM" },
  ) {
    return unwrapApiResponse<FeatureFlagItem>(
      apiClient.patch(`/admin/operations/feature-flags/${key}`, input),
    );
  },

  listActiveAnnouncements() {
    return unwrapApiResponse<AnnouncementItem[]>(
      apiClient.get("/admin/operations/announcements/active"),
    );
  },

  listPublicAnnouncements(tenantId?: string) {
    const qs = tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : "";
    return unwrapApiResponse<AnnouncementItem[]>(
      apiClient.get(`/admin/operations/public/announcements${qs}`),
    );
  },

  listAnnouncements() {
    return unwrapApiResponse<AnnouncementItem[]>(
      apiClient.get("/admin/operations/announcements"),
    );
  },

  createAnnouncement(input: {
    title: string;
    message: string;
    severity: "INFO" | "WARNING" | "CRITICAL";
    startsAt: string;
    endsAt?: string | null;
    isActive: boolean;
  }) {
    return unwrapApiResponse<AnnouncementItem>(
      apiClient.post("/admin/operations/announcements", input),
    );
  },

  updateAnnouncement(
    id: string,
    input: Partial<{
      title: string;
      message: string;
      severity: "INFO" | "WARNING" | "CRITICAL";
      startsAt: string;
      endsAt: string | null;
      isActive: boolean;
    }>,
  ) {
    return unwrapApiResponse<AnnouncementItem>(
      apiClient.patch(`/admin/operations/announcements/${id}`, input),
    );
  },

  deleteAnnouncement(id: string) {
    return unwrapApiResponse<{ id: string; deleted: boolean }>(
      apiClient.delete(`/admin/operations/announcements/${id}`),
    );
  },
};
