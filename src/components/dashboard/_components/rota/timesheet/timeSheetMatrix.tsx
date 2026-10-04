import type { ReactNode } from "react";
import type { TimesheetRecord } from "@/lib/api/timesheet";
import { TONE, formatSecondsDuration } from "./timesheet-utils";

type Variant = "card" | "chip";

export function MetricTile({
    label,
    value,
    tone,
    variant,
}: {
    label: string;
    value: ReactNode;
    tone?: string;
    variant: Variant;
}) {
    const color = tone ?? "text-foreground";

    if (variant === "card") {
        return (
            <div className="rounded-xl border bg-background/80 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {label}
                </p>
                <p className={`mt-1 text-lg font-bold ${color}`}>{value}</p>
            </div>
        );
    }

    return (
        <div className="rounded-lg bg-muted/40 px-2.5 py-1.5 text-xs">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {label}
            </p>
            <p className={`mt-0.5 font-semibold ${color}`}>{value}</p>
        </div>
    );
}

export function TimesheetMetricGrid({
    timesheet: t,
    variant,
    showLate = false,
    className = "",
}: {
    timesheet: TimesheetRecord;
    variant: Variant;
    showLate?: boolean;
    className?: string;
}) {
    const fmt = formatSecondsDuration;

    return (
        <div
            className={`grid ${variant === "card" ? "gap-2" : "gap-1.5"} ${className}`}
        >
            <MetricTile
                variant={variant}
                label="Shifts Worked"
                value={variant === "chip" ? `${t.shiftsWorked} shifts` : t.shiftsWorked}
            />
            <MetricTile
                variant={variant}
                label="Worked Time"
                value={fmt(t.workedSeconds)}
                tone={TONE.worked}
            />
            <MetricTile
                variant={variant}
                label="Break Duration"
                value={fmt(t.breakSeconds)}
                tone={TONE.breaks}
            />
            <MetricTile
                variant={variant}
                label="Overtime"
                value={fmt(t.overtimeSeconds)}
                tone={TONE.overtime}
            />
            {showLate && (
                <MetricTile
                    variant={variant}
                    label="Late Arrival"
                    value={fmt(t.lateSeconds)}
                />
            )}
            <MetricTile
                variant={variant}
                label="Exceptions"
                value={t.exceptionCount}
                tone={TONE.exceptions}
            />
        </div>
    );
}

// Label-over-value stat used inside the dialogs
export function SummaryStat({
    label,
    value,
    tone,
}: {
    label: string;
    value: ReactNode;
    tone?: string;
}) {
    return (
        <div>
            <span className="block text-[10px] font-semibold uppercase text-muted-foreground">
                {label}
            </span>
            <span className={`text-sm font-bold ${tone ?? "text-foreground"}`}>
                {value}
            </span>
        </div>
    );
}