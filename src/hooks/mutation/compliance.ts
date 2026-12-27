import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  ComplianceApi,
  type BreachSeverity,
  type BreachStatus,
  type DataSubjectRequestType,
} from "@/lib/api/compliance";
import { complianceKeys } from "../query/compliance";

export function useSetupMfaMutation() {
  return useMutation({
    mutationFn: () => ComplianceApi.setupMfa(),
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to initialize MFA setup")),
  });
}

export function useEnableMfaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => ComplianceApi.enableMfa(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success("Two-factor authentication enabled");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Invalid MFA verification code")),
  });
}

export function useEnablePasswordMfaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (password: string) => ComplianceApi.enablePasswordMfa(password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.mfaStatus() });
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success("Security password MFA enabled");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to save security password")),
  });
}

export function useRegisterPasskeyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      credentialId: string;
      publicKeySpki: string;
      algorithm: number;
      clientDataJSON: string;
      mode: "BIOMETRIC" | "PASSKEY";
      label?: string;
    }) => ComplianceApi.verifyPasskeyRegistration(input),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.mfaStatus() });
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success(
        vars.mode === "BIOMETRIC"
          ? "Device fingerprint / biometric MFA enabled"
          : "Passkey MFA enabled",
      );
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to register passkey")),
  });
}

export function useRemovePasskeyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => ComplianceApi.removePasskey(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.mfaStatus() });
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success("Passkey removed");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to remove passkey")),
  });
}

export function useDisableMfaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      code?: string;
      mfaPassword?: string;
      mfaAssertion?: import("@/lib/webauthn").WebAuthnAssertionPayload;
    }) => ComplianceApi.disableMfa(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.mfaStatus() });
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success("Two-factor authentication disabled");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to disable MFA")),
  });
}

export function useGrantBreakGlassMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      patientId: string;
      reason: string;
      durationMinutes?: number;
    }) => ComplianceApi.grantBreakGlass(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.all });
      toast.success("Emergency break-glass access granted and audited");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to grant break-glass access")),
  });
}

export function useVerifyAuditChainMutation() {
  return useMutation({
    mutationFn: () => ComplianceApi.verifyAuditChain(),
    onSuccess: (res) => {
      if (res.valid) {
        toast.success(`Audit hash chain verified (${res.checkedCount} entries)`);
      } else {
        toast.error(`Audit chain integrity violation at entry ${res.brokenAtId}`);
      }
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to verify audit chain")),
  });
}

export function useRotateEncryptionKeysMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => ComplianceApi.rotateEncryptionKeys(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success(
        `Rotated to key v${res.rotated.keyVersion}; re-encrypted ${res.batch.processed} records`,
      );
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to rotate encryption keys")),
  });
}

export function useCaptureConsentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      patientId: string;
      purpose: string;
      scope: string;
      notes?: string;
    }) => ComplianceApi.captureConsent(input),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: complianceKeys.consents(vars.patientId),
      });
      toast.success("Patient consent recorded");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to capture consent")),
  });
}

export function useWithdrawConsentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; patientId: string }) =>
      ComplianceApi.withdrawConsent(id),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: complianceKeys.consents(vars.patientId),
      });
      toast.success("Patient consent withdrawn");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to withdraw consent")),
  });
}

export function useCreateDsrMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      patientId: string;
      type: DataSubjectRequestType;
      requestedByEmail?: string;
      details?: string;
    }) => ComplianceApi.createDsr(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.dsrs() });
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success("Data subject request logged");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to create DSR")),
  });
}

export function useResolveDsrMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...input
    }: {
      id: string;
      action: "COMPLETE" | "REJECT";
      responseSummary?: string;
      legalBasis?: string;
    }) => ComplianceApi.resolveDsr(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.dsrs() });
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success("Data subject request resolved");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to resolve DSR")),
  });
}

export function useUpsertRetentionPolicyMutation() {
  return useMutation({
    mutationFn: (input: {
      recordType: string;
      retentionDays: number;
      autoPurge: boolean;
      anonymizeOnErasure: boolean;
    }) => ComplianceApi.upsertRetentionPolicy(input),
    onSuccess: () => toast.success("Retention policy saved"),
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to save retention policy")),
  });
}

export function useReportBreachMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      title: string;
      severity: BreachSeverity;
      description: string;
      affectedRecordCount?: number;
    }) => ComplianceApi.reportBreach(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.breaches() });
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success("Breach incident logged (72-hour NDPC SLA started)");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to log breach incident")),
  });
}

export function useUpdateBreachMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...input
    }: {
      id: string;
      status: BreachStatus;
      containmentNotes?: string;
    }) => ComplianceApi.updateBreach(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.breaches() });
      queryClient.invalidateQueries({ queryKey: complianceKeys.dashboard() });
      toast.success("Breach incident updated");
    },
    onError: (err) =>
      toast.error(getApiErrorMessage(err, "Failed to update breach incident")),
  });
}
