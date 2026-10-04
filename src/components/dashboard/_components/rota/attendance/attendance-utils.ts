// components/rota/attendance-utils.ts
export const fmtTime = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
    : "—";

export const fmtDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    : "—";

export const fmtDuration = (ms: number | null | undefined) => {
  if (ms == null) return "—";
  const totalSec = Math.max(0, Math.round(ms / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const s = totalSec % 60;
  if (h) return s > 0 ? `${h}h ${m}m ${s}s` : `${h}h ${m}m`;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
};

export const fmtSeconds = (totalSeconds: number | null | undefined) => {
  if (totalSeconds == null) return "—";
  return fmtDuration(totalSeconds * 1000);
};

export const label = (s?: string | null) =>
  s
    ? s
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase())
    : "";

export const diffMs = (a?: string | null, b?: string | null) =>
  a && b ? new Date(a).getTime() - new Date(b).getTime() : null;

export const sortBreaks = <T extends { startedAt: string }>(breaks: T[] = []) =>
  [...breaks].sort(
    (a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
  );

export const breakMs = (b: { startedAt: string; endedAt?: string | null }) =>
  diffMs(b.endedAt ?? new Date().toISOString(), b.startedAt) ?? 0;

export interface AttendanceLiveMetrics {
  isOnBreak: boolean;
  grossSeconds: number;
  totalBreakSeconds: number;
  activeBreakSeconds: number;
  workedSeconds: number;
  overtimeSeconds: number;
}

export function calculateAttendanceLiveMetrics(
  r: {
    clockInTime: string;
    clockOutTime?: string | null;
    status: string;
    breakStartedAt?: string | null;
    totalSeconds?: number | null;
    totalBreakSeconds?: number | null;
    totalBreakMinutes?: number | null;
    overtimeSeconds?: number | null;
    overtimeMinutes?: number | null;
  },
  now: Date = new Date(),
): AttendanceLiveMetrics {
  const clockIn = new Date(r.clockInTime).getTime();
  const isClockedOut = Boolean(r.clockOutTime);
  const clockOut = isClockedOut
    ? new Date(r.clockOutTime!).getTime()
    : now.getTime();

  const grossSeconds = Math.max(0, Math.floor((clockOut - clockIn) / 1000));

  // Is currently on break?
  const isOnBreak =
    !isClockedOut &&
    (r.status === "ON_BREAK" || Boolean(r.breakStartedAt));

  // Completed breaks from DB
  const completedBreakSeconds =
    r.totalBreakSeconds != null
      ? r.totalBreakSeconds
      : (r.totalBreakMinutes || 0) * 60;

  // Active break in progress
  const activeBreakSeconds =
    isOnBreak && r.breakStartedAt
      ? Math.max(
        0,
        Math.floor(
          (now.getTime() - new Date(r.breakStartedAt).getTime()) / 1000,
        ),
      )
      : 0;

  const totalBreakSeconds = completedBreakSeconds + activeBreakSeconds;

  // Net worked seconds (PAUSES during active break)
  const workedSeconds = isClockedOut
    ? (r.totalSeconds != null
      ? r.totalSeconds
      : Math.max(0, grossSeconds - completedBreakSeconds))
    : Math.max(0, grossSeconds - totalBreakSeconds);

  const overtimeSeconds =
    r.overtimeSeconds != null
      ? r.overtimeSeconds
      : (r.overtimeMinutes || 0) * 60;

  return {
    isOnBreak,
    grossSeconds,
    totalBreakSeconds,
    activeBreakSeconds,
    workedSeconds,
    overtimeSeconds,
  };
}
