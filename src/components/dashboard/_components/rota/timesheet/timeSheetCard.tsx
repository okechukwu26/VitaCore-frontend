import { Building2, MapPin, Send, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TimesheetRecord } from "@/lib/api/timesheet";
import { fmtDate } from "../attendance/attendance-utils";
import { StatusBadge } from "./statusBadge";
import { TimesheetMetricGrid } from "./timeSheetMatrix";

interface Props {
    timesheet: TimesheetRecord;
    mine: boolean;
    submitting: boolean;
    onSubmit: (id: string) => void;
    onReview: (timesheet: TimesheetRecord) => void;
    onDetails: (timesheet: TimesheetRecord) => void;
}

export function TimesheetCard({
    timesheet: ts,
    mine,
    submitting,
    onSubmit,
    onReview,
    onDetails,
}: Props) {
    const canSubmit = mine && (ts.status === "OPEN" || ts.status === "REJECTED");
    const canReview = !mine && ts.status === "SUBMITTED";

    return (
        <div className="space-y-3 rounded-xl border border-border/70 bg-card p-4 shadow-xs transition-all hover:border-border">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    {!mine && ts.staffName && (
                        <p className="text-sm font-semibold text-foreground">
                            {ts.staffName}
                            {ts.staffEmail && (
                                <span className="ml-2 text-xs font-normal text-muted-foreground">
                                    {ts.staffEmail}
                                </span>
                            )}
                        </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                        Pay Period:{" "}
                        <span className="font-semibold text-foreground">
                            {fmtDate(ts.periodStart)} – {fmtDate(ts.periodEnd)}
                        </span>
                    </p>
                    {(ts.locationName || ts.departmentName) && (
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            {ts.locationName && (
                                <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {ts.locationName}
                                </span>
                            )}
                            {ts.departmentName && (
                                <span className="inline-flex items-center gap-1">
                                    <Building2 className="h-3 w-3" />
                                    {ts.departmentName}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={ts.status} />

                    {canReview && (
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={() => onReview(ts)}
                        >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Review
                        </Button>
                    )}

                    {canSubmit && (
                        <Button
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={() => onSubmit(ts.id)}
                            disabled={submitting}
                        >
                            <Send className="h-3 w-3" />
                            {ts.status === "REJECTED" ? "Resubmit" : "Submit"}
                        </Button>
                    )}

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground"
                        onClick={() => onDetails(ts)}
                    >
                        Details
                    </Button>
                </div>
            </div>

            <TimesheetMetricGrid
                timesheet={ts}
                variant="chip"
                className="grid-cols-2 border-t border-border/40 pt-3 sm:grid-cols-3 lg:grid-cols-5"
            />

            {ts.reviewNote && (
                <div className="rounded-md border bg-muted/30 p-2.5 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">
                        Supervisor Note{ts.reviewedByName ? ` (${ts.reviewedByName})` : ""}:
                    </span>{" "}
                    {ts.reviewNote}
                </div>
            )}
        </div>
    );
}