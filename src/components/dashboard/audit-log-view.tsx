"use client";

import { useState } from "react";
import {
  Activity,
  Clock,
  Download,
  Layers,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useComplianceAuditLogsQuery,
  usePatientAccessHistoryQuery,
} from "@/hooks/query/compliance";
import { useVerifyAuditChainMutation } from "@/hooks/mutation/compliance";

export function AuditLogView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [patientLookupId, setPatientLookupId] = useState("");
  const [activePatientId, setActivePatientId] = useState("");

  const {
    data: logsData,
    isLoading,
    refetch,
  } = useComplianceAuditLogsQuery({
    ...(entityFilter !== "ALL" ? { entityType: entityFilter } : {}),
    limit: 50,
  });

  const { data: patientAccessData, isLoading: patientAccessLoading } =
    usePatientAccessHistoryQuery(
      activePatientId || undefined,
      Boolean(activePatientId),
    );

  const verifyMutation = useVerifyAuditChainMutation();

  const logs = activePatientId
    ? (patientAccessData?.result ?? [])
    : (logsData?.result ?? []);

  const normalizedLogs = logs.map((log) => ({
    ...log,
    actor: log.actorUser
      ? `${log.actorUser.firstName || ""} ${log.actorUser.lastName || ""}`.trim() ||
        log.actorUser.email
      : log.actorUserId || "System",
    details: log.summary || "-",
    timestamp: log.createdAt,
    entityId: log.entityId || "N/A",
  }));

  const filteredLogs = normalizedLogs.filter((log) => {
    const q = searchQuery.toLowerCase();
    return (
      log.actor.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q) ||
      log.entityId.toLowerCase().includes(q)
    );
  });

  function handleExport() {
    const jsonStr = JSON.stringify(filteredLogs, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vitalcore-audit-log-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Audit trail exported to JSON");
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground">
            <ShieldCheck className="h-6 w-6 text-primary" />
            System audit trail &amp; security logs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tamper-evident hash-chained compliance log of clinical reads,
            mutations, break-glass events, and exports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => verifyMutation.mutate()}
            disabled={verifyMutation.isPending}
            className="gap-2"
          >
            <UserCheck className="h-4 w-4" />
            {verifyMutation.isPending ? "Verifying..." : "Verify hash chain"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="gap-2"
          >
            <Clock className="h-4 w-4" />
            Refresh
          </Button>
          <Button size="sm" onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" />
            Export log
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Total audit entries</span>
              <Layers className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {logsData?.total ?? logs.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Append-only hash-chained entries
            </div>
          </CardContent>
        </Card>

        <Card className="border-success bg-success-subtle">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-success">
              <span>Patient &amp; EMR events</span>
              <Activity className="h-4 w-4 text-success" />
            </CardDescription>
            <CardTitle className="text-2xl font-semibold text-success tabular-nums">
              {
                logs.filter(
                  (l) =>
                    l.entityType === "Patient" ||
                    l.entityType === "Encounter" ||
                    l.entityType === "PatientConsent",
                ).length
              }
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-success/80">
              Reads, updates, consents
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Break-glass &amp; privacy</span>
              <ShieldCheck className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              {
                logs.filter(
                  (l) =>
                    l.action === "BREAK_GLASS" ||
                    l.action === "ANONYMIZE" ||
                    l.entityType === "DataSubjectRequest",
                ).length
              }
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Emergency overrides &amp; DSRs
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Chain verification</span>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl font-semibold text-success">
              {verifyMutation.data
                ? verifyMutation.data.valid
                  ? "Valid"
                  : "Tampered"
                : "Ready"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {verifyMutation.data
                ? `${verifyMutation.data.checkedCount} entries checked`
                : "Click Verify hash chain"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Who accessed this patient lookup */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            Who accessed this patient
          </CardTitle>
          <CardDescription className="text-xs">
            Enter a Patient ID (UUID) to filter the audit log to every read,
            update, export, and break-glass access for that patient.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2">
          <Input
            value={patientLookupId}
            onChange={(e) => setPatientLookupId(e.target.value)}
            placeholder="Patient UUID..."
            className="max-w-sm font-mono text-xs"
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => setActivePatientId(patientLookupId.trim())}
            disabled={!patientLookupId.trim()}
          >
            Lookup access history
          </Button>
          {activePatientId && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setActivePatientId("");
                setPatientLookupId("");
              }}
            >
              Clear filter
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Filter and Log Table */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search actor, action, details, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <Select value={entityFilter} onValueChange={setEntityFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="All entities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All entities</SelectItem>
                  <SelectItem value="Patient">Patient</SelectItem>
                  <SelectItem value="Encounter">Encounter</SelectItem>
                  <SelectItem value="PatientConsent">PatientConsent</SelectItem>
                  <SelectItem value="DataSubjectRequest">
                    DataSubjectRequest
                  </SelectItem>
                  <SelectItem value="RetentionPolicy">RetentionPolicy</SelectItem>
                  <SelectItem value="DataBreachIncident">
                    DataBreachIncident
                  </SelectItem>
                  <SelectItem value="FileAttachment">FileAttachment</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-y border-border bg-muted/50 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Entity &amp; ID</th>
                  <th className="px-4 py-3">Summary &amp; reason</th>
                  <th className="px-4 py-3">Request / IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading || patientAccessLoading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      Loading audit logs...
                    </td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      No audit entries match your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-muted/40">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground">
                        {log.actor}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className="font-mono text-xs">
                          {log.action}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-foreground">
                          {log.entityType}
                        </div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {log.entityId}
                        </div>
                      </td>
                      <td className="max-w-xs px-4 py-3 text-xs text-muted-foreground">
                        <div className="truncate text-foreground">
                          {log.details}
                        </div>
                        {log.reason && (
                          <div className="truncate text-warning">
                            Reason: {log.reason}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        <div>{log.ipAddress || "—"}</div>
                        {log.entryHash && (
                          <div className="truncate">
                            #{log.entryHash.slice(0, 10)}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
