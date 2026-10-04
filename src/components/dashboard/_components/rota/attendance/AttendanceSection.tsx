// components/rota/AttendanceSection.tsx
"use client";

import { AttendanceBreaks, ShiftAttendance } from "@/lib/api/attendance";
import { ChevronDown, Clock, Coffee } from "lucide-react";
import { useState } from "react";
import {
  calculateAttendanceLiveMetrics,
  fmtDuration,
  fmtSeconds,
  fmtTime,
  label,
} from "./attendance-utils";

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

function BreakList({ breaks = [] }: { breaks: AttendanceBreaks[] }) {
  return (
    <ul className="space-y-1.5">
      {breaks.map((b, i) => {
        const ongoing = !b.endedAt;
        const durMs =
          b.durationSeconds != null
            ? b.durationSeconds * 1000
            : (b.durationMinutes ?? 0) * 60000;

        return (
          <li
            key={b.id || i}
            className="flex items-start justify-between gap-2 rounded-lg border border-dashed bg-background/60 px-2.5 py-1.5"
          >
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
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
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${ongoing
                ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                : "bg-muted text-muted-foreground"
                }`}
            >
              {ongoing ? "On break" : fmtDuration(durMs)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function RecordItem({ r }: { r: ShiftAttendance }) {
  const breaks = r.breaks ?? [];
  const metrics = calculateAttendanceLiveMetrics(r, new Date());

  return (
    <li className="space-y-3 p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-foreground">
          {r.shiftDate || "Duty date"}
        </span>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${metrics.isOnBreak
            ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
            : r.status === "CLOCKED_IN"
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "bg-muted text-muted-foreground"
            }`}
        >
          {metrics.isOnBreak ? "On break" : label(r.status)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat
          title="Clock in"
          value={fmtTime(r.clockInTime || (r as any).clockIn)}
        />
        <Stat
          title="Clock out"
          value={fmtTime(r.clockOutTime || (r as any).clockOut)}
        />
        <Stat
          title={metrics.isOnBreak ? "Worked (Paused)" : "Worked"}
          value={fmtSeconds(metrics.workedSeconds)}
          tone="text-emerald-600 dark:text-emerald-400"
        />
        <Stat
          title="Break"
          value={fmtSeconds(metrics.totalBreakSeconds)}
          tone="text-amber-600 dark:text-amber-400"
        />
      </div>

      {breaks.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Breaks ({breaks.length})
          </p>
          <BreakList breaks={breaks} />
        </div>
      )}

      {r.notes && <p className="text-muted-foreground">{r.notes}</p>}
    </li>
  );
}

export function AttendanceSection({
  records = [],
}: {
  records?: ShiftAttendance[];
}) {
  const [open, setOpen] = useState(false);

  if (!records || !records.length) return null;

  const latest = records[records.length - 1];
  const breakCount = records.reduce((n, r) => n + (r.breaks?.length ?? 0), 0);
  const summary = [
    latest.breakStartedAt ? "On break" : label(latest.status),
    breakCount
      ? `${breakCount} ${breakCount === 1 ? "break" : "breaks"}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="overflow-hidden rounded-xl border bg-muted/20">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex min-w-0 items-center gap-2">
          <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="text-sm font-semibold">Attendance</span>
          <span className="rounded-full bg-muted px-1.5 text-[11px] font-semibold leading-5 text-muted-foreground">
            {records.length}
          </span>
          {summary && (
            <span className="truncate text-xs text-muted-foreground">
              · {summary}
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""
            }`}
        />
      </button>

      {open && (
        <ul className="max-h-80 divide-y overflow-y-auto border-t animate-in fade-in slide-in-from-top-1">
          {records.map((r, i) => (
            <RecordItem key={r.id || i} r={r} />
          ))}
        </ul>
      )}
    </div>
  );
}
