import { fmtDuration } from "../attendance/attendance-utils";

export const PAGE_SIZE_OPTIONS = [10, 20, 50];

export const TONE = {
    worked: "text-emerald-600 dark:text-emerald-400",
    breaks: "text-amber-600 dark:text-amber-400",
    overtime: "text-sky-600 dark:text-sky-400",
    exceptions: "text-rose-600 dark:text-rose-400",
} as const;

export const formatSecondsDuration = (sec?: number | null) =>
    sec == null ? "0s" : fmtDuration(sec * 1000);