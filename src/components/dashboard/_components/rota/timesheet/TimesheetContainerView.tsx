// components/rota/timesheet/TimesheetContainerView.tsx
"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useCalculateContainerTotalsMutation,
  useReviewTimesheetEntryMutation,
} from "@/hooks/mutation/timesheet";
import {
  useCurrentTimesheetContainerQuery,
  useTimesheetContainerEntriesQuery,
} from "@/hooks/query/timesheet";
import type {
  StaffContainerSummary,
  TimesheetEntry,
} from "@/lib/api/timesheet";
import {
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  FilePlus,
  FileSpreadsheet,
  Layers,
  RefreshCw,
  TrendingUp,
  User,
  Users,
  X,
} from "lucide-react";
import { CreateManualEntryDialog } from "./CreateManualEntryDialog";

function fmtSecondsToHMS(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  if (hours === 0 && minutes === 0) return "0m";
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

interface TimesheetContainerViewProps {
  mine?: boolean;
}

export function TimesheetContainerView({
  mine = false,
}: TimesheetContainerViewProps) {
  const [activeTab, setActiveTab] = useState<"staff" | "entries">("staff");
  const [isManualEntryOpen, setIsManualEntryOpen] = useState(false);

  const {
    data: container,
    isLoading: isLoadingContainer,
    refetch: refetchContainer,
  } = useCurrentTimesheetContainerQuery();

  const { data: entries = [], isLoading: isLoadingEntries } =
    useTimesheetContainerEntriesQuery(container?.id, undefined, {
      enabled: Boolean(container?.id),
    });

  const calculateMutation = useCalculateContainerTotalsMutation();
  const reviewMutation = useReviewTimesheetEntryMutation();

  const handleCalculate = async () => {
    if (!container) return;
    await calculateMutation.mutateAsync(container.id);
    await refetchContainer();
  };

  const handleReviewEntry = async (
    entryId: string,
    decision: "APPROVE" | "REJECT",
  ) => {
    await reviewMutation.mutateAsync({ entryId, decision });
  };

  if (isLoadingContainer) {
    return (
      <Card className="p-8 text-center border-border/70 text-sm text-muted-foreground">
        Loading active pay period container...
      </Card>
    );
  }

  if (!container) {
    return (
      <Card className="p-8 text-center border-dashed border-border/70 text-sm text-muted-foreground">
        <Layers className="mx-auto h-8 w-8 text-muted-foreground/60 mb-2" />
        <p className="font-semibold text-foreground">No Active Period Container</p>
        <p className="text-xs text-muted-foreground mt-1">
          Timesheet containers are initialized per pay period cycle.
        </p>
      </Card>
    );
  }

  const staffSummaries: StaffContainerSummary[] =
    container.staffSummaries || [];

  const startDateStr = new Date(container.periodStart).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const endDateStr = new Date(container.periodEnd).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Container Period Banner */}
      <Card className="border-border/70 shadow-xs overflow-hidden">
        <div className="h-1.5 bg-primary" />
        <CardHeader className="p-5 pb-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/30 text-[10px] font-bold uppercase tracking-wider"
                >
                  {container.periodType} CYCLE
                </Badge>
                <Badge
                  variant="outline"
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    container.status === "APPROVED"
                      ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                      : container.status === "LOCKED"
                        ? "bg-muted text-muted-foreground"
                        : "bg-blue-500/10 text-blue-700 border-blue-500/30"
                  }`}
                >
                  {container.status}
                </Badge>
              </div>
              <CardTitle className="mt-2 text-xl font-bold text-foreground">
                {container.title}
              </CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1 text-xs">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                <span>
                  {startDateStr} – {endDateStr}
                </span>
                {container.calculatedAt && (
                  <span className="text-muted-foreground">
                    • Last recalculated:{" "}
                    {new Date(container.calculatedAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </CardDescription>
            </div>

            {/* Actions: Recalculate & Manual Entry */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCalculate}
                disabled={calculateMutation.isPending}
                className="gap-1.5 text-xs font-semibold shadow-xs"
              >
                <Calculator className="h-3.5 w-3.5 text-primary" />
                {calculateMutation.isPending
                  ? "Recalculating..."
                  : "Calculate Period Totals"}
              </Button>

              <Button
                size="sm"
                onClick={() => setIsManualEntryOpen(true)}
                className="gap-1.5 text-xs font-semibold shadow-xs bg-primary text-primary-foreground"
              >
                <FilePlus className="h-3.5 w-3.5" />
                Add Manual Entry
              </Button>
            </div>
          </div>
        </CardHeader>

        {/* Aggregated Totals Strip */}
        <CardContent className="p-5 pt-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-t border-border/60">
            <div className="rounded-xl border bg-muted/20 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" />
                Total Hours Worked
              </p>
              <p className="mt-1 text-2xl font-bold text-primary tabular-nums">
                {fmtSecondsToHMS(container.totalWorkedSeconds)}
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Coffee className="h-3.5 w-3.5 text-amber-600" />
                Total Break Time
              </p>
              <p className="mt-1 text-2xl font-bold text-foreground tabular-nums">
                {fmtSecondsToHMS(container.totalBreakSeconds)}
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-rose-600" />
                Total Overtime
              </p>
              <p className="mt-1 text-2xl font-bold text-rose-600 tabular-nums">
                {fmtSecondsToHMS(container.totalOvertimeSeconds)}
              </p>
            </div>

            <div className="rounded-xl border bg-muted/20 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-blue-600" />
                Total Entries Logged
              </p>
              <p className="mt-1 text-2xl font-bold text-foreground tabular-nums">
                {container.entryCount}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Switcher: Staff Breakdown vs All Container Entries */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <div className="flex items-center gap-2">
            <Button
              variant={activeTab === "staff" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("staff")}
              className="gap-1.5 text-xs font-semibold"
            >
              <Users className="h-3.5 w-3.5" />
              Staff Hours Summary ({staffSummaries.length})
            </Button>

            <Button
              variant={activeTab === "entries" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab("entries")}
              className="gap-1.5 text-xs font-semibold"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Container Entries Ledger ({entries.length})
            </Button>
          </div>
        </div>

        {activeTab === "staff" ? (
          /* Staff Breakdown Table */
          <Card className="border-border/70 shadow-xs overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead className="text-xs font-bold">Staff Member</TableHead>
                  <TableHead className="text-xs font-bold text-center">
                    Entries
                  </TableHead>
                  <TableHead className="text-xs font-bold">Worked Time</TableHead>
                  <TableHead className="text-xs font-bold">Breaks</TableHead>
                  <TableHead className="text-xs font-bold">Overtime</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffSummaries.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-xs text-muted-foreground"
                    >
                      No staff time entries recorded in this container period yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  staffSummaries.map((staff) => (
                    <TableRow key={staff.membershipId} className="text-xs">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <User className="h-3.5 w-3.5 text-muted-foreground" />
                          <div>
                            <p className="font-semibold text-foreground">
                              {staff.staffName || "Staff Member"}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {staff.staffEmail}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-mono tabular-nums">
                        {staff.entryCount}
                      </TableCell>
                      <TableCell className="font-bold text-primary tabular-nums">
                        {fmtSecondsToHMS(staff.totalWorkedSeconds)}
                      </TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">
                        {fmtSecondsToHMS(staff.totalBreakSeconds)}
                      </TableCell>
                      <TableCell className="text-rose-600 font-semibold tabular-nums">
                        {staff.totalOvertimeSeconds > 0
                          ? fmtSecondsToHMS(staff.totalOvertimeSeconds)
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        ) : (
          /* Detailed Entries Ledger */
          <Card className="border-border/70 shadow-xs overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead className="text-xs font-bold">Date & Staff</TableHead>
                  <TableHead className="text-xs font-bold">Time Window</TableHead>
                  <TableHead className="text-xs font-bold">Worked Duration</TableHead>
                  <TableHead className="text-xs font-bold">Break</TableHead>
                  <TableHead className="text-xs font-bold">Overtime</TableHead>
                  <TableHead className="text-xs font-bold">Source</TableHead>
                  <TableHead className="text-xs font-bold">Status</TableHead>
                  <TableHead className="text-xs font-bold text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="py-8 text-center text-xs text-muted-foreground"
                    >
                      No timesheet entries in this container yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  entries.map((entry: TimesheetEntry) => {
                    const entryDate = new Date(entry.entryDate).toLocaleDateString(
                      [],
                      { month: "short", day: "numeric" },
                    );
                    const startTime = new Date(entry.startsAt).toLocaleTimeString(
                      [],
                      { hour: "2-digit", minute: "2-digit" },
                    );
                    const endTime = new Date(entry.endsAt).toLocaleTimeString(
                      [],
                      { hour: "2-digit", minute: "2-digit" },
                    );

                    return (
                      <TableRow key={entry.id} className="text-xs">
                        <TableCell>
                          <div>
                            <span className="font-bold text-foreground">
                              {entryDate}
                            </span>
                            <p className="text-[11px] text-muted-foreground font-medium">
                              {entry.staffName || "Staff"}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground font-mono tabular-nums">
                          {startTime} – {endTime}
                        </TableCell>
                        <TableCell className="font-bold text-primary tabular-nums">
                          {fmtSecondsToHMS(entry.workedSeconds)}
                        </TableCell>
                        <TableCell className="text-muted-foreground tabular-nums">
                          {fmtSecondsToHMS(entry.breakSeconds)}
                        </TableCell>
                        <TableCell className="text-rose-600 font-medium tabular-nums">
                          {entry.overtimeSeconds > 0
                            ? fmtSecondsToHMS(entry.overtimeSeconds)
                            : "—"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="text-[10px] uppercase font-semibold"
                          >
                            {entry.isManual ? "Manual Entry" : "Attendance Sync"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-bold uppercase ${
                              entry.status === "APPROVED"
                                ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                                : entry.status === "REJECTED"
                                  ? "bg-rose-500/10 text-rose-700 border-rose-500/30"
                                  : "bg-amber-500/10 text-amber-700 border-amber-500/30"
                            }`}
                          >
                            {entry.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {entry.status === "PENDING" && !mine ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleReviewEntry(entry.id, "APPROVE")
                                }
                                disabled={reviewMutation.isPending}
                                className="h-7 px-2 text-emerald-600 hover:bg-emerald-50 text-[11px]"
                              >
                                <Check className="h-3 w-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleReviewEntry(entry.id, "REJECT")
                                }
                                disabled={reviewMutation.isPending}
                                className="h-7 px-2 text-destructive hover:bg-rose-50 text-[11px]"
                              >
                                <X className="h-3 w-3 mr-1" />
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-[11px]">
                              —
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      <CreateManualEntryDialog
        open={isManualEntryOpen}
        onOpenChange={setIsManualEntryOpen}
        containerId={container.id}
        onSuccess={() => {
          refetchContainer();
        }}
      />
    </div>
  );
}
