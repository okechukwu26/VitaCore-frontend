import { useQuery } from "@tanstack/react-query";
import { ComplianceApi } from "@/lib/api/compliance";

export const complianceKeys = {
  all: ["compliance"] as const,
  mfaStatus: () => [...complianceKeys.all, "mfa-status"] as const,
  dashboard: () => [...complianceKeys.all, "dashboard"] as const,
  auditLogs: (params?: Record<string, unknown>) =>
    [...complianceKeys.all, "audit-logs", params] as const,
  auditVerify: () => [...complianceKeys.all, "audit-verify"] as const,
  patientAccess: (patientId: string) =>
    [...complianceKeys.all, "patient-access", patientId] as const,
  consents: (patientId: string) =>
    [...complianceKeys.all, "consents", patientId] as const,
  dsrs: () => [...complianceKeys.all, "dsrs"] as const,
  breaches: () => [...complianceKeys.all, "breaches"] as const,
};

export function useMfaStatusQuery(enabled = true) {
  return useQuery({
    queryKey: complianceKeys.mfaStatus(),
    queryFn: () => ComplianceApi.getMfaStatus(),
    enabled,
  });
}

export function useComplianceDashboardQuery(enabled = true) {
  return useQuery({
    queryKey: complianceKeys.dashboard(),
    queryFn: () => ComplianceApi.getDashboard(),
    enabled,
  });
}

export function useComplianceAuditLogsQuery(
  params?: {
    entityType?: string;
    entityId?: string;
    action?: string;
    page?: number;
    limit?: number;
  },
  enabled = true,
) {
  return useQuery({
    queryKey: complianceKeys.auditLogs(params),
    queryFn: () => ComplianceApi.getAuditLogs(params),
    enabled,
  });
}

export function usePatientAccessHistoryQuery(
  patientId: string | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: complianceKeys.patientAccess(patientId ?? ""),
    queryFn: () => ComplianceApi.getPatientAccessHistory(patientId!),
    enabled: Boolean(patientId) && enabled,
  });
}

export function usePatientConsentsQuery(
  patientId: string | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: complianceKeys.consents(patientId ?? ""),
    queryFn: () => ComplianceApi.listPatientConsents(patientId!),
    enabled: Boolean(patientId) && enabled,
  });
}

export function useDsrsQuery(enabled = true) {
  return useQuery({
    queryKey: complianceKeys.dsrs(),
    queryFn: () => ComplianceApi.listDsrs(),
    enabled,
  });
}

export function useBreachesQuery(enabled = true) {
  return useQuery({
    queryKey: complianceKeys.breaches(),
    queryFn: () => ComplianceApi.listBreaches(),
    enabled,
  });
}
