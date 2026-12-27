import { apiClient, unwrapApiResponse } from "./client";

export type ConsentStatus = "GRANTED" | "WITHDRAWN";
export type DataSubjectRequestType =
  | "ACCESS"
  | "RECTIFICATION"
  | "RESTRICTION"
  | "ERASURE";
export type DataSubjectRequestStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED"
  | "RESTRICTED_CLINICAL";
export type BreachSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type BreachStatus =
  | "DETECTED"
  | "CONTAINED"
  | "INVESTIGATING"
  | "NOTIFIED_NDPC"
  | "CLOSED";

export interface ComplianceDashboardData {
  encryption: {
    activeKeyVersion: number | null;
    kmsKeyId: string | null;
    totalPatients: number;
    encryptedPatients: number;
  };
  mfaCoverage: {
    totalActiveStaff: number;
    mfaEnabledStaff: number;
    coveragePercent: number;
  };
  dataSubjectRequests: {
    pendingDsrs: number;
    overdueDsrs: number;
  };
  activeBreakGlassCount: number;
  openBreaches: number;
  auditIntegrity: {
    valid: boolean;
    checkedCount: number;
    brokenAtId: string | null;
  };
}

export interface AuditLogEntry {
  id: string;
  tenantId: string;
  actorUserId: string | null;
  actorUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string | null;
  locationId: string | null;
  requestId: string | null;
  reason: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  prevHash: string | null;
  entryHash: string | null;
  createdAt: string;
}

export interface PatientConsentRecord {
  id: string;
  patientId: string;
  purpose: string;
  scope: string;
  status: ConsentStatus;
  grantedAt: string;
  withdrawnAt: string | null;
  notes: string | null;
}

export interface DataSubjectRequestRecord {
  id: string;
  patientId: string;
  type: DataSubjectRequestType;
  status: DataSubjectRequestStatus;
  requestedByEmail: string | null;
  details: string | null;
  legalBasis: string | null;
  responseSummary: string | null;
  dueAt: string;
  completedAt: string | null;
  createdAt: string;
}

export interface DataBreachIncidentRecord {
  id: string;
  title: string;
  severity: BreachSeverity;
  status: BreachStatus;
  description: string;
  affectedRecordCount: number | null;
  detectedAt: string;
  ndpcNotificationDueAt: string;
  ndpcNotifiedAt: string | null;
  containmentNotes: string | null;
}

export const ComplianceApi = {
  // MFA
  setupMfa: () =>
    unwrapApiResponse<{
      secret: string;
      otpauthUrl: string;
      backupCodes: string[];
    }>(apiClient.post("/compliance/mfa/setup")),

  getMfaStatus: () =>
    unwrapApiResponse<{
      mfaEnabled: boolean;
      mfaMethod: string | null;
      hasMfaPassword: boolean;
      hasBiometric: boolean;
      hasPasskey: boolean;
      passkeys: Array<{
        id: string;
        label: string;
        deviceType: string;
        createdAt: string;
        lastUsedAt: string | null;
      }>;
    }>(apiClient.get("/compliance/mfa/status")),

  enablePasswordMfa: (password: string) =>
    unwrapApiResponse(apiClient.post("/compliance/mfa/password", { password })),

  getPasskeyRegistrationOptions: (mode: "BIOMETRIC" | "PASSKEY") =>
    unwrapApiResponse<import("@/lib/webauthn").WebAuthnCreationOptionsJSON>(
      apiClient.post("/compliance/mfa/passkey/register/options", { mode }),
    ),

  verifyPasskeyRegistration: (input: {
    credentialId: string;
    publicKeySpki: string;
    algorithm: number;
    clientDataJSON: string;
    mode: "BIOMETRIC" | "PASSKEY";
    label?: string;
  }) =>
    unwrapApiResponse(
      apiClient.post("/compliance/mfa/passkey/register/verify", input),
    ),

  removePasskey: (id: string) =>
    unwrapApiResponse(apiClient.delete(`/compliance/mfa/passkey/${id}`)),

  enableMfa: (code: string) =>
    unwrapApiResponse<{ mfaEnabled: boolean }>(
      apiClient.post("/compliance/mfa/enable", { code }),
    ),

  disableMfa: (input: {
    code?: string;
    mfaPassword?: string;
    mfaAssertion?: import("@/lib/webauthn").WebAuthnAssertionPayload;
  }) =>
    unwrapApiResponse<{ mfaEnabled: boolean }>(
      apiClient.post("/compliance/mfa/disable", input),
    ),

  // Break-glass
  grantBreakGlass: (input: {
    patientId: string;
    reason: string;
    durationMinutes?: number;
  }) => unwrapApiResponse(apiClient.post("/compliance/break-glass", input)),

  revokeBreakGlass: (id: string) =>
    unwrapApiResponse(apiClient.patch(`/compliance/break-glass/${id}/revoke`)),

  // Audit logs
  getAuditLogs: (params?: {
    entityType?: string;
    entityId?: string;
    actorUserId?: string;
    action?: string;
    page?: number;
    limit?: number;
  }) =>
    unwrapApiResponse<{
      result: AuditLogEntry[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(apiClient.get("/compliance/audit-logs", { params })),

  getPatientAccessHistory: (patientId: string, page = 1, limit = 25) =>
    unwrapApiResponse<{
      result: AuditLogEntry[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(
      apiClient.get(`/compliance/patients/${patientId}/access-history`, {
        params: { page, limit },
      }),
    ),

  verifyAuditChain: () =>
    unwrapApiResponse<{
      valid: boolean;
      checkedCount: number;
      brokenAtId: string | null;
    }>(apiClient.get("/compliance/audit-logs/verify")),

  // Encryption & S3
  rotateEncryptionKeys: () =>
    unwrapApiResponse<{
      rotated: { keyVersion: number; kmsKeyId: string };
      batch: { processed: number; targetKeyVersion: number };
    }>(apiClient.post("/compliance/encryption/rotate")),

  getPresignedFileUrl: (key: string, expiresIn = 300) =>
    unwrapApiResponse<{ url: string; expiresIn: number }>(
      apiClient.get("/compliance/files/presigned", {
        params: { key, expiresIn },
      }),
    ),

  // Consents
  captureConsent: (input: {
    patientId: string;
    purpose: string;
    scope: string;
    notes?: string;
  }) =>
    unwrapApiResponse<PatientConsentRecord>(
      apiClient.post("/compliance/consents", input),
    ),

  withdrawConsent: (id: string) =>
    unwrapApiResponse<PatientConsentRecord>(
      apiClient.patch(`/compliance/consents/${id}/withdraw`),
    ),

  listPatientConsents: (patientId: string) =>
    unwrapApiResponse<PatientConsentRecord[]>(
      apiClient.get(`/compliance/patients/${patientId}/consents`),
    ),

  // DSR
  createDsr: (input: {
    patientId: string;
    type: DataSubjectRequestType;
    requestedByEmail?: string;
    details?: string;
  }) =>
    unwrapApiResponse<DataSubjectRequestRecord>(
      apiClient.post("/compliance/dsr", input),
    ),

  listDsrs: () =>
    unwrapApiResponse<DataSubjectRequestRecord[]>(
      apiClient.get("/compliance/dsr"),
    ),

  resolveDsr: (
    id: string,
    input: {
      action: "COMPLETE" | "REJECT";
      responseSummary?: string;
      legalBasis?: string;
    },
  ) =>
    unwrapApiResponse<DataSubjectRequestRecord>(
      apiClient.patch(`/compliance/dsr/${id}/resolve`, input),
    ),

  // Retention, Legal Hold & Breaches
  upsertRetentionPolicy: (input: {
    recordType: string;
    retentionDays: number;
    autoPurge: boolean;
    anonymizeOnErasure: boolean;
  }) => unwrapApiResponse(apiClient.put("/compliance/retention-policies", input)),

  setPatientLegalHold: (
    patientId: string,
    input: { legalHold: boolean; reason?: string },
  ) =>
    unwrapApiResponse(
      apiClient.patch(`/compliance/patients/${patientId}/legal-hold`, input),
    ),

  runRetentionPurge: () =>
    unwrapApiResponse<{ purgedPatients: number }>(
      apiClient.post("/compliance/retention/purge"),
    ),

  reportBreach: (input: {
    title: string;
    severity: BreachSeverity;
    description: string;
    affectedRecordCount?: number;
  }) =>
    unwrapApiResponse<DataBreachIncidentRecord>(
      apiClient.post("/compliance/breaches", input),
    ),

  updateBreach: (
    id: string,
    input: { status: BreachStatus; containmentNotes?: string },
  ) =>
    unwrapApiResponse<DataBreachIncidentRecord>(
      apiClient.patch(`/compliance/breaches/${id}`, input),
    ),

  listBreaches: () =>
    unwrapApiResponse<DataBreachIncidentRecord[]>(
      apiClient.get("/compliance/breaches"),
    ),

  getDashboard: () =>
    unwrapApiResponse<ComplianceDashboardData>(
      apiClient.get("/compliance/dashboard"),
    ),
};
