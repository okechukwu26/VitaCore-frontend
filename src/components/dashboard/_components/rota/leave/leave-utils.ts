import {
    CheckCircle2,
    Clock3,
    X,
    XCircle,
    type LucideIcon,
} from "lucide-react";
import type {
    LeaveRequestRecord,
    LeaveStatus,
    LeaveType,
} from "@/lib/api/leave";

export type LeaveTab = "mine" | "manage";
export const PAGE_SIZE = 20;

export const LEAVE_TYPE_LABELS: Record<LeaveType, { label: string; color: string }> = {
    ANNUAL: { label: "Annual Vacation", color: "bg-blue-500/10 text-blue-700 border-blue-500/30" },
    SICK: { label: "Sick Leave", color: "bg-rose-500/10 text-rose-700 border-rose-500/30" },
    MATERNITY: { label: "Maternity Leave", color: "bg-purple-500/10 text-purple-700 border-purple-500/30" },
    PATERNITY: { label: "Paternity Leave", color: "bg-indigo-500/10 text-indigo-700 border-indigo-500/30" },
    UNPAID: { label: "Unpaid Leave", color: "bg-amber-500/10 text-amber-700 border-amber-500/30" },
    COMPASSIONATE: { label: "Compassionate", color: "bg-teal-500/10 text-teal-700 border-teal-500/30" },
    STUDY: { label: "Study / CME", color: "bg-cyan-500/10 text-cyan-700 border-cyan-500/30" },
    OTHER: { label: "Other Leave", color: "bg-slate-500/10 text-slate-700 border-slate-500/30" },
};

export const typeConfig = (t: LeaveType) =>
    LEAVE_TYPE_LABELS[t] ?? LEAVE_TYPE_LABELS.OTHER;

export const STATUS_CONFIG: Record<
    LeaveStatus,
    { label: string; className: string; icon: LucideIcon }
> = {
    PENDING: {
        label: "Pending Review",
        className: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
        icon: Clock3,
    },
    APPROVED: {
        label: "Approved",
        className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        icon: CheckCircle2,
    },
    REJECTED: {
        label: "Rejected",
        className: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
        icon: XCircle,
    },
    CANCELLED: {
        label: "Cancelled",
        className: "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/30",
        icon: X,
    },
};

// ── People ───────────────────────────────────────────────────────────────────

export const staffNameOf = (l: LeaveRequestRecord) =>
    l.staffName || (l.user ? `${l.user.firstName} ${l.user.lastName}` : "Staff");

export const staffEmailOf = (l: LeaveRequestRecord) =>
    l.staffEmail || l.user?.email;

export const reviewerNameOf = (l: LeaveRequestRecord) =>
    l.reviewedBy ? `${l.reviewedBy.firstName} ${l.reviewedBy.lastName}` : null;

// ── Dates ────────────────────────────────────────────────────────────────────
// Leave dates are date-only (UTC midnight), so they are formatted in UTC to avoid
// off-by-one days. "Today" comes from the user's local clock, not toISOString().

const pad = (n: number) => String(n).padStart(2, "0");

export const localDateKey = (d = new Date()) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const addDaysKey = (key: string, days: number) => {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

export const dateKey = (iso: string) => iso.slice(0, 10);

export const fmtLeaveDate = (iso: string) =>
    new Date(iso).toLocaleDateString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
    });

export const fmtRange = (start: string, end: string, sep = "–") =>
    `${fmtLeaveDate(start)} ${sep} ${fmtLeaveDate(end)}`;

export const dayLabel = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;