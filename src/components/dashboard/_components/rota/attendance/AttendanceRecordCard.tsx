// components/rota/AttendanceRecordCard.tsx
"use client";

import { Button } from "@/components/ui/button";
import { useReopenAttendanceMutation } from "@/hooks/mutation/attendance";
import type { ShiftAttendance } from "@/lib/api/attendance";
import type { ShiftEodReport } from "@/lib/api/eod";
import { useAuthStore } from "@/stores/auth-store";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Coffee,
  Edit3,
  FilePlus,
  FileText,
  LogIn,
  LogOut,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EodReportModal } from "../eod/EodReportModal";
import { AttendanceEventTimeline } from "./AttendanceEventTimeline";
import {
  calculateAttendanceLiveMetrics,
  diffMs,
  fmtDate,
  fmtDuration,
  fmtSeconds,
  fmtTime,
  label,
} from "./attendance-utils";

const GRACE_MIN = 5; // minutes before late / early is flagged

const STATUS_TONE: Record<string, string> = {
  CLOCKED_IN: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  ON_BREAK: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  CLOCKED_OUT: "bg-muted text-muted-foreground",
  AUTO_CLOCKED_OUT: "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
};

const Chip = ({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) => (
  <span
    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${className}`}
  >
    {children}
  </span>
);

const Stat = ({
  title,
  value,
  tone,
}: {
  title: string;
  value: string;
  tone?: string;
}) => (
  <div className="rounded-lg border bg-background px-2.5 py-1.5">
    <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
      {title}
    </p>
    <p className={`text-sm font-semibold ${tone ?? "text-foreground"}`}>
      {value}
    </p>
  </div>
);

const Field = ({ title, value }: { title: string; value?: string | null }) =>
  value ? (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <p className="mt-0.5 whitespace-pre-wrap text-xs text-foreground">
        {value}
      </p>
    </div>
  ) : null;

function EodBlock({
  eod,
  onEdit,
}: {
  eod: ShiftEodReport;
  onEdit?: () => void;
}) {
  const incidents = eod.incidents || [];
  const isApproved = eod.reviewStatus === "APPROVED";

  return (
    <div className="space-y-2.5 rounded-lg border bg-background p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold">
          <FileText className="h-3.5 w-3.5 text-muted-foreground" />
          End-of-day report
        </p>
        <div className="flex items-center gap-1.5">
          {eod.patientsAttendedCount != null && (
            <Chip className="bg-muted text-muted-foreground">
              {eod.patientsAttendedCount} patients
            </Chip>
          )}
          <Chip
            className={
              isApproved
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                : eod.reviewStatus === "CHANGES_REQUESTED"
                  ? "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                  : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
            }
          >
            {label(eod.reviewStatus)}
          </Chip>

          {!isApproved && onEdit && (
            <Button
              size="sm"
              variant="outline"
              onClick={onEdit}
              className="h-6 px-2 text-[10px] font-semibold gap-1 ml-1"
            >
              <Edit3 className="h-3 w-3" />
              Edit EOD
            </Button>
          )}
        </div>
      </div>

      <Field title="Summary" value={eod.summary} />
      <Field title="Duties completed" value={eod.dutiesCompleted} />
      <Field title="Patient highlights" value={eod.patientHighlights} />
      <Field
        title="Equipment / supply issues"
        value={eod.equipmentOrSupplyIssues}
      />
      <Field title="Pending tasks" value={eod.pendingTasks} />
      <Field title="Handover notes" value={eod.handoverNotes} />

      {incidents.length > 0 && (
        <div className="space-y-1.5 rounded-md border border-rose-200 bg-rose-50/70 p-2.5 dark:border-rose-900/50 dark:bg-rose-950/20">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            Incidents ({incidents.length})
          </p>
          {incidents.map((inc, i) => (
            <div key={inc.id || i} className="text-xs">
              <p className="font-semibold text-rose-800 dark:text-rose-200">
                {label(inc.severity)}
              </p>
              <p className="text-muted-foreground">{inc.description}</p>
            </div>
          ))}
        </div>
      )}

      {eod.supervisorFeedback && (
        <div className="rounded-md border bg-muted/40 p-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Supervisor feedback {eod.reviewedByName ? `(by ${eod.reviewedByName})` : ""}
          </p>
          <p className="mt-0.5 text-xs text-foreground">
            {eod.supervisorFeedback}
          </p>
        </div>
      )}
    </div>
  );
}

export function AttendanceRecordCard({
  record: r,
  showStaff = false,
}: {
  record: ShiftAttendance;
  showStaff?: boolean;
}) {
  const currentUserId = useAuthStore((state) => state.user?.id);
  const isMine = r.userId === currentUserId;
  const [open, setOpen] = useState(false);
  const [isEodModalOpen, setIsEodModalOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const reopenMutation = useReopenAttendanceMutation();

  const isLive = !r.clockOutTime;

  useEffect(() => {
    if (!isLive) return;
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [isLive]);

  // API returns breaks newest-first, so sort chronologically
  const breaks = useMemo(
    () =>
      [...(r.breaks ?? [])].sort(
        (a, b) =>
          new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
      ),
    [r.breaks],
  );

  const metrics = calculateAttendanceLiveMetrics(r, now);
  const onBreak = metrics.isOnBreak;

  // Punctuality against the scheduled window
  const lateMin = Math.round(
    (diffMs(r.clockInTime, r.shiftStartsAt) ?? 0) / 60000,
  );
  const earlyOutMin = r.clockOutTime
    ? Math.round((diffMs(r.shiftEndsAt, r.clockOutTime) ?? 0) / 60000)
    : 0;

  const title = r.shiftTemplateName || label(r.shiftType) || "Duty session";
  const hasDetails = breaks.length > 0 || !!r.eodReport || !!r.notes;

  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-xs transition-all hover:border-border">
      <div className="space-y-3 p-3 sm:p-4">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            {showStaff && r.staffName && (
              <p className="truncate text-sm font-semibold text-foreground">
                {r.staffName}
                {r.staffEmail && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {r.staffEmail}
                  </span>
                )}
              </p>
            )}
            <p
              className={
                showStaff
                  ? "text-xs text-muted-foreground"
                  : "font-semibold text-foreground"
              }
            >
              {title}
              {r.shiftType && r.shiftTemplateName && (
                <span className="text-muted-foreground">
                  {" "}
                  · {label(r.shiftType)}
                </span>
              )}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {fmtDate(r.shiftDate)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {r.isExtraShift && (
              <Chip className="bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                Extra shift
              </Chip>
            )}
            <Chip
              className={
                STATUS_TONE[onBreak ? "ON_BREAK" : r.status] ??
                STATUS_TONE.CLOCKED_OUT
              }
            >
              {onBreak ? "On break" : label(r.status)}
            </Chip>
          </div>
        </div>

        {/* Where */}
        {(r.locationName || r.departmentName) && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {r.locationName && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {r.locationName}
              </span>
            )}
            {r.departmentName && (
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                {r.departmentName}
              </span>
            )}
          </div>
        )}

        {/* Scheduled vs actual */}
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg bg-muted/40 px-2.5 py-1.5 text-xs">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Scheduled
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 font-medium">
              <Clock3 className="h-3.5 w-3.5 text-muted-foreground" />
              {fmtTime(r.shiftStartsAt)} – {fmtTime(r.shiftEndsAt)}
            </p>
          </div>

          <div className="rounded-lg bg-muted/40 px-2.5 py-1.5 text-xs">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Clock in
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-medium">
              <LogIn className="h-3.5 w-3.5 text-emerald-600" />
              {fmtTime(r.clockInTime)}
              {r.clockInMethod && (
                <span className="font-normal text-muted-foreground">
                  via {r.clockInMethod.toLowerCase()}
                </span>
              )}
              {r.shiftStartsAt &&
                (lateMin > GRACE_MIN ? (
                  <Chip className="bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                    Late {fmtDuration(lateMin * 60000)}
                  </Chip>
                ) : (
                  <Chip className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    On time
                  </Chip>
                ))}
            </p>
          </div>

          <div className="rounded-lg bg-muted/40 px-2.5 py-1.5 text-xs">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Clock out
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-medium">
              <LogOut className="h-3.5 w-3.5 text-rose-600" />
              {r.clockOutTime ? (
                <>
                  {fmtTime(r.clockOutTime)}
                  {r.clockOutMethod && (
                    <span className="font-normal text-muted-foreground">
                      via {r.clockOutMethod.toLowerCase()}
                    </span>
                  )}
                  {r.shiftEndsAt && earlyOutMin > GRACE_MIN && (
                    <Chip className="bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                      Left {fmtDuration(earlyOutMin * 60000)} early
                    </Chip>
                  )}
                </>
              ) : onBreak ? (
                <span className="text-amber-700 dark:text-amber-400">
                  On break since {fmtTime(r.breakStartedAt)}
                </span>
              ) : (
                <span className="text-emerald-700 dark:text-emerald-400">Still on duty</span>
              )}
            </p>
          </div>
        </div>

        {/* Duration stats */}
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          <Stat
            title={r.clockOutTime ? "Total" : "Gross Time"}
            value={fmtSeconds(metrics.grossSeconds)}
          />
          <Stat
            title={`Breaks (${breaks.length}${onBreak ? " · Active" : ""})`}
            value={fmtSeconds(metrics.totalBreakSeconds)}
            tone="text-amber-700 dark:text-amber-400"
          />
          <Stat
            title={onBreak ? "Worked (Paused)" : "Net Worked"}
            value={fmtSeconds(metrics.workedSeconds)}
            tone="text-emerald-700 dark:text-emerald-400"
          />
          <Stat
            title="Overtime"
            value={metrics.overtimeSeconds > 0 ? fmtSeconds(metrics.overtimeSeconds) : "None"}
            tone={metrics.overtimeSeconds > 0 ? "text-rose-600" : "text-muted-foreground"}
          />
        </div>

        {/* Action Row for EOD Handover and Accidental Clockout Resumption */}
        {r.clockOutTime && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/50">
            <div className="flex flex-wrap items-center gap-2">
              {isMine && !r.eodReport && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsEodModalOpen(true)}
                  className="text-primary border-primary/30 hover:bg-primary/10 text-xs font-semibold gap-1.5"
                >
                  <FilePlus className="h-3.5 w-3.5" />
                  Create EOD Handover
                </Button>
              )}

              {isMine && r.eodReport && r.eodReport.reviewStatus !== "APPROVED" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsEodModalOpen(true)}
                  className="text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/10 text-xs font-semibold gap-1.5"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit EOD Report
                </Button>
              )}
            </div>

            {isMine &&
              r.status === "CLOCKED_OUT" &&
              (!r.shiftEndsAt || new Date(r.shiftEndsAt) > new Date()) && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => reopenMutation.mutate(r.id)}
                  disabled={reopenMutation.isPending}
                  className="text-amber-600 border-amber-500/30 hover:bg-amber-500/10 text-xs font-semibold gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {reopenMutation.isPending ? "Resuming…" : "Resume Shift"}
                </Button>
              )}
          </div>
        )}
      </div>

      {/* Expandable details */}
      {hasDetails && (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex w-full items-center justify-between gap-2 border-t bg-muted/20 px-3 py-2 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
          >
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {breaks.length > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Coffee className="h-3.5 w-3.5" />
                  {breaks.length} {breaks.length === 1 ? "break" : "breaks"}
                </span>
              )}
              {r.eodReport && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  EOD report
                </span>
              )}
              <span>{open ? "Hide details" : "View details"}</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </button>

          {open && (
            <div className="space-y-3 border-t p-3 animate-in fade-in slide-in-from-top-1 sm:p-4">
              {breaks.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Breaks
                  </p>
                  <ul className="space-y-1.5">
                    {breaks.map((b, i) => {
                      const ongoing = !b.endedAt;
                      const durationDisplay =
                        b.durationSeconds != null
                          ? fmtDuration(b.durationSeconds * 1000)
                          : fmtDuration(diffMs(b.endedAt, b.startedAt));

                      return (
                        <li
                          key={b.id || i}
                          className="flex items-start justify-between gap-2 rounded-lg border border-dashed bg-background/60 px-2.5 py-1.5"
                        >
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-xs font-medium">
                              <Coffee className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                              Break {i + 1}
                              <span className="font-normal text-muted-foreground">
                                {fmtTime(b.startedAt)} –{" "}
                                {ongoing ? "now" : fmtTime(b.endedAt)}
                              </span>
                            </p>
                            {b.reason && (
                              <p className="mt-0.5 pl-5 text-[11px] text-muted-foreground">
                                {b.reason}
                              </p>
                            )}
                          </div>
                          <Chip
                            className={
                              ongoing
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                                : "bg-muted text-muted-foreground"
                            }
                          >
                            {ongoing ? "On break" : durationDisplay}
                          </Chip>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {r.eodReport && (
                <EodBlock
                  eod={r.eodReport}
                  onEdit={() => setIsEodModalOpen(true)}
                />
              )}

              <AttendanceEventTimeline attendanceId={r.id} />

              {r.notes && <Field title="Notes" value={r.notes} />}
            </div>
          )}
        </>
      )}

      {/* EOD Creation / Editing Modal */}
      <EodReportModal
        open={isEodModalOpen}
        onOpenChange={setIsEodModalOpen}
        attendanceId={r.id}
        attendanceDate={r.shiftDate}
        shiftLabel={title}
        clockInTime={r.clockInTime}
        clockOutTime={r.clockOutTime}
        existingReport={r.eodReport}
      />
    </div>
  );
}
