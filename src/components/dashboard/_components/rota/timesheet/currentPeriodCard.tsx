import { Send, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type { TimesheetRecord } from "@/lib/api/timesheet";
import { fmtDate } from "../attendance/attendance-utils";
import { StatusBadge } from "./statusBadge";
import { TimesheetMetricGrid } from "./timeSheetMatrix";

interface Props {
    timesheet: TimesheetRecord;
    submitting: boolean;
    onSubmit: (id: string) => void;
}

export function CurrentPeriodCard({ timesheet: t, submitting, onSubmit }: Props) {
    const canSubmit = t.status === "OPEN" || t.status === "REJECTED";

    return (
        <Card className="overflow-hidden border-primary/30 shadow-md">
            <div className="h-1.5 bg-gradient-to-r from-primary to-sky-600" />
            <CardHeader className="p-4 pb-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                            Current Pay Period
                        </p>
                        <CardTitle className="mt-1 text-lg font-bold text-foreground">
                            {fmtDate(t.periodStart)} – {fmtDate(t.periodEnd)}
                        </CardTitle>
                        <CardDescription className="mt-0.5 text-xs">
                            All clock-in and clock-out sessions for this interval are
                            automatically compiled here.
                        </CardDescription>
                    </div>

                    <div className="flex items-center gap-2">
                        <StatusBadge status={t.status} />
                        {canSubmit && (
                            <Button
                                size="sm"
                                className="gap-1.5"
                                onClick={() => onSubmit(t.id)}
                                disabled={submitting}
                            >
                                <Send className="h-3.5 w-3.5" />
                                {submitting
                                    ? "Submitting…"
                                    : t.status === "REJECTED"
                                        ? "Resubmit Timesheet"
                                        : "Submit Timesheet"}
                            </Button>
                        )}
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4 p-4 pt-0">
                <TimesheetMetricGrid
                    timesheet={t}
                    variant="card"
                    showLate
                    className="grid-cols-2 sm:grid-cols-4 lg:grid-cols-6"
                />

                {t.reviewNote && (
                    <div
                        className={`rounded-xl border p-3.5 text-xs ${t.status === "REJECTED"
                            ? "border-rose-200 bg-rose-50/70 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200"
                            : "border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-200"
                            }`}
                    >
                        <p className="flex items-center gap-1.5 font-semibold">
                            <ShieldCheck className="h-4 w-4" />
                            Supervisor Note{t.reviewedByName ? ` (by ${t.reviewedByName})` : ""}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap leading-relaxed">
                            {t.reviewNote}
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}