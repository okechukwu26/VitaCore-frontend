import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface AuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary?: string;
  details?: string;
  actor?: string;
  ipAddress?: string;
  actorUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  timestamp?: string;
  createdAt?: string;
}

export const AuditLogApi = {
  async getAuditLogs(params?: { action?: string; entityType?: string; limit?: number }): Promise<AuditLogItem[]> {
    try {
      return await unwrapApiResponse<AuditLogItem[]>(apiClient.get("/audit-logs", { params }));
    } catch {
      return [];
    }
  },
};
