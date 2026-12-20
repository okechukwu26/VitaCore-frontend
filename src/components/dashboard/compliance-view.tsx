"use client";

import { useState } from "react";
import {
  AlertOctagon,
  CheckCircle2,
  Database,
  FileWarning,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Timer,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useBreachesQuery,
  useComplianceDashboardQuery,
  useDsrsQuery,
} from "@/hooks/query/compliance";
import {
  useCreateDsrMutation,
  useReportBreachMutation,
  useResolveDsrMutation,
  useRotateEncryptionKeysMutation,
  useUpdateBreachMutation,
  useUpsertRetentionPolicyMutation,
} from "@/hooks/mutation/compliance";
import type {
  BreachSeverity,
  BreachStatus,
  DataSubjectRequestType,
} from "@/lib/api/compliance";

const tabTriggerClass =
  "gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground " +
  "data-[state=active]:bg-primary/10 data-[state=active]:text-primary " +
  "data-[state=active]:shadow-none";

export function ComplianceView() {
  const { data: dashboard, isLoading, refetch } = useComplianceDashboardQuery();
  const { data: dsrs = [] } = useDsrsQuery();
  const { data: breaches = [] } = useBreachesQuery();

  const rotateMutation = useRotateEncryptionKeysMutation();
  const createDsrMutation = useCreateDsrMutation();
  const resolveDsrMutation = useResolveDsrMutation();
  const retentionMutation = useUpsertRetentionPolicyMutation();
  const reportBreachMutation = useReportBreachMutation();
  const updateBreachMutation = useUpdateBreachMutation();

  const [dsrForm, setDsrForm] = useState({
    patientId: "",
    type: "ACCESS" as DataSubjectRequestType,
    requestedByEmail: "",
    details: "",
  });

  const [retentionForm, setRetentionForm] = useState({
    recordType: "CLINICAL_RECORD",
    retentionDays: "2555",
    autoPurge: false,
    anonymizeOnErasure: true,
  });

  const [breachForm, setBreachForm] = useState({
    title: "",
    severity: "HIGH" as BreachSeverity,
    affectedRecordCount: "",
    description: "",
  });

  function handleCreateDsr(e: React.FormEvent) {
    e.preventDefault();
    if (!dsrForm.patientId.trim()) return;
    createDsrMutation.mutate(
      {
        patientId: dsrForm.patientId.trim(),
        type: dsrForm.type,
        requestedByEmail: dsrForm.requestedByEmail.trim() || undefined,
        details: dsrForm.details.trim() || undefined,
      },
      {
        onSuccess: () =>
          setDsrForm({
            patientId: "",
            type: "ACCESS",
            requestedByEmail: "",
            details: "",
          }),
      },
    );
  }

  function handleSaveRetention(e: React.FormEvent) {
    e.preventDefault();
    retentionMutation.mutate({
      recordType: retentionForm.recordType,
      retentionDays: Number(retentionForm.retentionDays) || 2555,
      autoPurge: retentionForm.autoPurge,
      anonymizeOnErasure: retentionForm.anonymizeOnErasure,
    });
  }

  function handleReportBreach(e: React.FormEvent) {
    e.preventDefault();
    if (!breachForm.title.trim() || breachForm.description.trim().length < 10) {
      return;
    }
    reportBreachMutation.mutate(
      {
        title: breachForm.title.trim(),
        severity: breachForm.severity,
        description: breachForm.description.trim(),
        affectedRecordCount: breachForm.affectedRecordCount
          ? Number(breachForm.affectedRecordCount)
          : undefined,
      },
      {
        onSuccess: () =>
          setBreachForm({
            title: "",
            severity: "HIGH",
            affectedRecordCount: "",
            description: "",
          }),
      },
    );
  }

  return (
    // CHANGED: w-full min-w-0 so content can't overflow the header divider
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground">
            <ShieldCheck className="h-6 w-6 text-primary" />
            Compliance &amp; data privacy (NDPA / HIPAA)
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor encryption, MFA coverage, data-subject requests, retention
            policies, and 72-hour NDPA breach notifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="gap-1.5"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => rotateMutation.mutate()}
            disabled={rotateMutation.isPending}
            className="gap-1.5"
          >
            <KeyRound className="h-4 w-4" />
            {rotateMutation.isPending ? "Rotating..." : "Rotate DEK"}
          </Button>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Encryption &amp; blind index</span>
              <Lock className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {isLoading
                ? "—"
                : `v${dashboard?.encryption.activeKeyVersion ?? 0}`}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {dashboard
              ? `${dashboard.encryption.encryptedPatients}/${dashboard.encryption.totalPatients} patients indexed`
              : "Loading encryption metrics"}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Staff MFA coverage</span>
              <KeyRound className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {isLoading ? "—" : `${dashboard?.mfaCoverage.coveragePercent ?? 0}%`}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {dashboard
              ? `${dashboard.mfaCoverage.mfaEnabledStaff}/${dashboard.mfaCoverage.totalActiveStaff} active staff`
              : "Loading MFA coverage"}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Pending DSRs</span>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {isLoading ? "—" : dashboard?.dataSubjectRequests.pendingDsrs ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {dashboard?.dataSubjectRequests.overdueDsrs
              ? `${dashboard.dataSubjectRequests.overdueDsrs} overdue (30-day SLA)`
              : "Within 30-day NDPA SLA"}
          </CardContent>
        </Card>

        <Card
          className={
            dashboard?.auditIntegrity.valid === false
              ? "border-destructive bg-destructive-subtle"
              : "border-success bg-success-subtle"
          }
        >
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Audit hash chain</span>
              {dashboard?.auditIntegrity.valid === false ? (
                <ShieldAlert className="h-4 w-4 text-destructive" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-success" />
              )}
            </CardDescription>
            <CardTitle className="text-2xl font-semibold">
              {dashboard?.auditIntegrity.valid === false ? "Tampered" : "Valid"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {dashboard
              ? `${dashboard.auditIntegrity.checkedCount} entries verified · ${dashboard.activeBreakGlassCount} break-glass active`
              : "Checking audit integrity"}
          </CardContent>
        </Card>
      </div>

      {/* CHANGED: explicit column layout + tab bar in its own block */}
      <Tabs
        defaultValue="dsr"
        orientation="horizontal"
        className="flex w-full min-w-0 flex-col gap-4"
      >
        <div className="w-full overflow-x-auto rounded-xl border border-border bg-card p-1.5">
          <TabsList className="flex h-auto w-full min-w-max justify-start gap-1 bg-transparent p-0">
            <TabsTrigger value="dsr" className={tabTriggerClass}>
              <Database className="h-4 w-4" />
              Data subject requests
            </TabsTrigger>
            <TabsTrigger value="retention" className={tabTriggerClass}>
              <Timer className="h-4 w-4" />
              Retention policies
            </TabsTrigger>
            <TabsTrigger value="breaches" className={tabTriggerClass}>
              <AlertOctagon className="h-4 w-4" />
              Breach incidents
              {(dashboard?.openBreaches ?? 0) > 0 && (
                <Badge className="ml-1 border-destructive bg-destructive-subtle px-1.5 py-0 text-xs text-destructive tabular-nums">
                  {dashboard?.openBreaches}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </div>

        {/* DSR Tab */}
        <TabsContent value="dsr" className="mt-0 space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Log new data subject request (NDPA)
              </CardTitle>
              <CardDescription>
                Track Access, Rectification, Restriction, or Erasure requests
                against the 30-day statutory deadline.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleCreateDsr}
                className="grid grid-cols-1 gap-3 sm:grid-cols-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="dsrPatientId">Patient ID (UUID)</Label>
                  <Input
                    id="dsrPatientId"
                    value={dsrForm.patientId}
                    onChange={(e) =>
                      setDsrForm((p) => ({ ...p, patientId: e.target.value }))
                    }
                    placeholder="UUID"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Request type</Label>
                  <Select
                    value={dsrForm.type}
                    onValueChange={(v) =>
                      setDsrForm((p) => ({
                        ...p,
                        type: v as DataSubjectRequestType,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACCESS">Access / Export</SelectItem>
                      <SelectItem value="RECTIFICATION">
                        Rectification
                      </SelectItem>
                      <SelectItem value="RESTRICTION">Restriction</SelectItem>
                      <SelectItem value="ERASURE">Erasure</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dsrEmail">Requester email</Label>
                  <Input
                    id="dsrEmail"
                    type="email"
                    value={dsrForm.requestedByEmail}
                    onChange={(e) =>
                      setDsrForm((p) => ({
                        ...p,
                        requestedByEmail: e.target.value,
                      }))
                    }
                    placeholder="patient@example.com"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    type="submit"
                    disabled={createDsrMutation.isPending}
                    className="w-full gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    Log DSR
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Active &amp; completed DSRs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {dsrs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No data subject requests logged yet.
                </p>
              ) : (
                dsrs.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-col justify-between gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{d.type}</Badge>
                        <Badge
                          className={
                            d.status === "COMPLETED" ||
                              d.status === "RESTRICTED_CLINICAL"
                              ? "border-success bg-success-subtle text-success"
                              : d.status === "REJECTED"
                                ? "border-destructive bg-destructive-subtle text-destructive"
                                : "border-warning bg-warning-subtle text-warning"
                          }
                        >
                          {d.status}
                        </Badge>
                        <span className="font-mono text-xs text-muted-foreground">
                          Patient: {d.patientId}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Due: {new Date(d.dueAt).toLocaleDateString()}
                        {d.legalBasis ? ` · Legal basis: ${d.legalBasis}` : ""}
                      </p>
                    </div>

                    {(d.status === "PENDING" || d.status === "IN_PROGRESS") && (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            resolveDsrMutation.mutate({
                              id: d.id,
                              action: "COMPLETE",
                            })
                          }
                          disabled={resolveDsrMutation.isPending}
                        >
                          Complete
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            resolveDsrMutation.mutate({
                              id: d.id,
                              action: "REJECT",
                            })
                          }
                          disabled={resolveDsrMutation.isPending}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Retention Policies Tab */}
        <TabsContent value="retention" className="mt-0">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Per-tenant retention policy
              </CardTitle>
              <CardDescription>
                Configure minimum clinical retention periods (e.g. 2,555 days /
                7 years) and anonymization on erasure.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSaveRetention}
                className="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <Label>Record type</Label>
                  <Select
                    value={retentionForm.recordType}
                    onValueChange={(v) =>
                      setRetentionForm((p) => ({ ...p, recordType: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CLINICAL_RECORD">
                        Clinical record (Encounters / Diagnoses)
                      </SelectItem>
                      <SelectItem value="PATIENT">Patient profile</SelectItem>
                      <SelectItem value="AUDIT_LOG">Audit log</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="retDays">Retention days</Label>
                  <Input
                    id="retDays"
                    type="number"
                    min={1}
                    max={36500}
                    value={retentionForm.retentionDays}
                    onChange={(e) =>
                      setRetentionForm((p) => ({
                        ...p,
                        retentionDays: e.target.value,
                      }))
                    }
                  />
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={retentionForm.anonymizeOnErasure}
                    onChange={(e) =>
                      setRetentionForm((p) => ({
                        ...p,
                        anonymizeOnErasure: e.target.checked,
                      }))
                    }
                  />
                  Anonymize PII on clinical-retention erasure
                </label>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={retentionForm.autoPurge}
                    onChange={(e) =>
                      setRetentionForm((p) => ({
                        ...p,
                        autoPurge: e.target.checked,
                      }))
                    }
                  />
                  Enable scheduled soft-delete purge
                </label>

                <div>
                  <Button type="submit" disabled={retentionMutation.isPending}>
                    {retentionMutation.isPending
                      ? "Saving..."
                      : "Save retention policy"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Breaches Tab */}
        <TabsContent value="breaches" className="mt-0 space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <AlertOctagon className="h-4 w-4 text-destructive" />
                Report security / data breach incident (72-hour NDPA SLA)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleReportBreach} className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="breachTitle">Incident title</Label>
                    <Input
                      id="breachTitle"
                      value={breachForm.title}
                      onChange={(e) =>
                        setBreachForm((p) => ({ ...p, title: e.target.value }))
                      }
                      placeholder="e.g. Unauthorized export detected"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Severity</Label>
                    <Select
                      value={breachForm.severity}
                      onValueChange={(v) =>
                        setBreachForm((p) => ({
                          ...p,
                          severity: v as BreachSeverity,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="CRITICAL">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="breachCount">
                      Estimated affected records
                    </Label>
                    <Input
                      id="breachCount"
                      type="number"
                      min={0}
                      value={breachForm.affectedRecordCount}
                      onChange={(e) =>
                        setBreachForm((p) => ({
                          ...p,
                          affectedRecordCount: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="breachDesc">
                    Incident summary &amp; containment scope
                  </Label>
                  <Textarea
                    id="breachDesc"
                    value={breachForm.description}
                    onChange={(e) =>
                      setBreachForm((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    rows={3}
                    required
                    minLength={10}
                  />
                </div>

                <Button
                  type="submit"
                  variant="destructive"
                  disabled={reportBreachMutation.isPending}
                  className="gap-1.5"
                >
                  <FileWarning className="h-4 w-4" />
                  {reportBreachMutation.isPending
                    ? "Logging..."
                    : "Log breach incident"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Incident register
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {breaches.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No breach incidents recorded.
                </p>
              ) : (
                breaches.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col justify-between gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {b.title}
                        </span>
                        <Badge variant="secondary">{b.severity}</Badge>
                        <Badge className="border-warning bg-warning-subtle text-warning">
                          {b.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Detected: {new Date(b.detectedAt).toLocaleString()} ·
                        NDPC 72h due:{" "}
                        {new Date(b.ndpcNotificationDueAt).toLocaleString()}
                      </p>
                    </div>

                    {b.status !== "CLOSED" && (
                      <div className="flex items-center gap-2">
                        {b.status !== "NOTIFIED_NDPC" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateBreachMutation.mutate({
                                id: b.id,
                                status: "NOTIFIED_NDPC" as BreachStatus,
                              })
                            }
                          >
                            Mark NDPC notified
                          </Button>
                        )}
                        <Button
                          size="sm"
                          onClick={() =>
                            updateBreachMutation.mutate({
                              id: b.id,
                              status: "CLOSED" as BreachStatus,
                            })
                          }
                        >
                          Close
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}