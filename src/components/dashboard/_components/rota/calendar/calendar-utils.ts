import type {
  CalendarEventItem,
  CalendarLeaveItem,
  CalendarShiftItem,
} from "@/lib/api/calendar";

export type CalendarViewMode = "MONTH" | "WEEK" | "AGENDA";

export type SelectedItem =
  | { type: "SHIFT"; item: CalendarShiftItem }
  | { type: "LEAVE"; item: CalendarLeaveItem }
  | { type: "EVENT"; item: CalendarEventItem };

export interface DayItems {
  shifts: CalendarShiftItem[];
  leaves: CalendarLeaveItem[];
  events: CalendarEventItem[];
}

export const EMPTY_DAY: DayItems = { shifts: [], leaves: [], events: [] };

export interface FacilityFilterState {
  locationId: string;
  departmentId: string;
  shiftType: string;
  leaveStatus: string;
}

export const INITIAL_FACILITY_FILTERS: FacilityFilterState = {
  locationId: "all",
  departmentId: "all",
  shiftType: "all",
  leaveStatus: "all",
};

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const DAY_MS = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");

// ── Dates ────────────────────────────────────────────────────────────────────
// All calendar math is done on UTC midnights, so grid cells, API date keys and
// navigation can't drift apart. Only "today" comes from the user's local clock.

export const toDateKey = (d: Date) => d.toISOString().slice(0, 10);

/** The user's local calendar date as YYYY-MM-DD. */
export function localTodayKey(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** UTC midnight of the user's local today. The navigation cursor starts here. */
export function startOfTodayUtc(now = new Date()) {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export function getMonthDays(year: number, month: number) {
  const lead = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const total = Math.ceil((lead + daysInMonth) / 7) * 7;

  return Array.from({ length: total }, (_, i) => {
    const date = new Date(Date.UTC(year, month, 1 - lead + i));
    return {
      date,
      dateStr: toDateKey(date),
      isCurrentMonth: date.getUTCMonth() === month,
    };
  });
}

export function getWeekDays(cursor: Date) {
  const start = Date.UTC(
    cursor.getUTCFullYear(),
    cursor.getUTCMonth(),
    cursor.getUTCDate() - cursor.getUTCDay(),
  );
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start + i * DAY_MS);
    return { date, dateStr: toDateKey(date) };
  });
}

export function shiftCursor(
  cursor: Date,
  mode: CalendarViewMode,
  dir: 1 | -1,
) {
  const y = cursor.getUTCFullYear();
  const m = cursor.getUTCMonth();
  const d = cursor.getUTCDate();
  if (mode === "WEEK") return new Date(Date.UTC(y, m, d + 7 * dir));
  // Month and agenda land on the 1st, so Jan 31 + 1 month can't overflow into March
  return new Date(Date.UTC(y, m + dir, 1));
}

/** Previous, current and next month, so week views that cross a boundary have data. */
export function getQueryRange(year: number, month: number) {
  return {
    startDate: toDateKey(new Date(Date.UTC(year, month - 1, 1))),
    endDate: toDateKey(new Date(Date.UTC(year, month + 2, 0))),
  };
}

export function rangeLabel(cursor: Date, mode: CalendarViewMode) {
  if (mode !== "WEEK") {
    return `${MONTH_NAMES[cursor.getUTCMonth()]} ${cursor.getUTCFullYear()}`;
  }
  const days = getWeekDays(cursor);
  const fmt = (d: Date, year: boolean) =>
    d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: year ? "numeric" : undefined,
      timeZone: "UTC",
    });
  return `${fmt(days[0].date, false)} – ${fmt(days[6].date, true)}`;
}

// ── Formatting ───────────────────────────────────────────────────────────────

export const fmtClock = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

/** Date-only values are UTC midnights, so format them in UTC to avoid off-by-one days. */
export const fmtDay = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { timeZone: "UTC" });

export const timeRange = (start?: string | null, end?: string | null) =>
  start && end ? `${fmtClock(start)} – ${fmtClock(end)}` : "";

export const staffPrefix = (mine: boolean, name?: string | null, sep = ": ") =>
  !mine && name ? `${name}${sep}` : "";

// ── Grouping ─────────────────────────────────────────────────────────────────

export function groupByDate(
  shifts: CalendarShiftItem[],
  leaves: CalendarLeaveItem[],
  events: CalendarEventItem[],
) {
  const map = new Map<string, DayItems>();
  const bucket = (key: string) => {
    let b = map.get(key);
    if (!b) {
      b = { shifts: [], leaves: [], events: [] };
      map.set(key, b);
    }
    return b;
  };

  for (const s of shifts) bucket(String(s.date).slice(0, 10)).shifts.push(s);

  // A leave request appears on every day it covers
  for (const l of leaves) {
    const end = new Date(l.endDate.slice(0, 10)).getTime();
    for (
      let t = new Date(l.startDate.slice(0, 10)).getTime();
      t <= end;
      t += DAY_MS
    ) {
      bucket(toDateKey(new Date(t))).leaves.push(l);
    }
  }

  for (const e of events) bucket(String(e.startsAt).slice(0, 10)).events.push(e);

  return map;
}

export type AgendaEntry =
  | { kind: "SHIFT"; key: string; dateKey: string; item: CalendarShiftItem }
  | { kind: "LEAVE"; key: string; dateKey: string; item: CalendarLeaveItem };

/** Shifts and leave for one month, in date order. */
export function buildAgenda(
  shifts: CalendarShiftItem[],
  leaves: CalendarLeaveItem[],
  year: number,
  month: number,
): AgendaEntry[] {
  const prefix = `${year}-${pad(month + 1)}`;
  const monthStart = `${prefix}-01`;
  const monthEnd = `${prefix}-31`; // string comparison, any day <= 31 works

  const entries: AgendaEntry[] = [];

  for (const s of shifts) {
    const dateKey = String(s.date).slice(0, 10);
    if (dateKey.startsWith(prefix)) {
      entries.push({ kind: "SHIFT", key: `s-${s.id}`, dateKey, item: s });
    }
  }

  for (const l of leaves) {
    const start = l.startDate.slice(0, 10);
    const end = l.endDate.slice(0, 10);
    if (start <= monthEnd && end >= monthStart) {
      entries.push({ kind: "LEAVE", key: `l-${l.id}`, dateKey: start, item: l });
    }
  }

  return entries.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}