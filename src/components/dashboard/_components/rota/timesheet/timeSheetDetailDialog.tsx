import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { TimesheetRecord } from "@/lib/api/timesheet";
import { fmtDate, fmtTime } from "../attendance/attendance-utils";
import { STATUS_CONFIG } from "./statusBadge";
import { SummaryStat } from "./timeSheetMatrix";
import { TONE, formatSecondsDuration } from "./timesheet-utils";

type Attendance = NonNullable<TimesheetRecord["attendances"]>[number];

function AttendanceRow({ att }: { att: Attendance }) {
    return (
        <div className="flex items-center justify-between p-2.5 hover:bg-muted/30">
            <div>
                <p className="font-medium text-foreground">
                    {fmtDate(att.shiftDate)} · {att.shiftTemplateName || att.shiftType || "Shift"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                    {fmtTime(att.clockInTime)} – {fmtTime(att.clockOutTime)}
                </p>
            </div>
            <div className="text-right">
                <p className="font-semibold text-emerald-600">
                    {formatSecondsDuration(att.totalSeconds)}
                </p>
                <p className="text-[10px] text-muted-foreground">
                    Break: {formatSecondsDuration(att.totalBreakSeconds)}
                </p>
            </div>
        </div>
    );
}

// Mount only while viewing
export function TimesheetDetailsDialog({
    timesheet: ts,
    onClose,
}: {
    timesheet: TimesheetRecord;
    onClose: () => void;
}) {
    const attendances = ts.attendances ?? [];

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Timesheet Pay Period Breakdown</DialogTitle>
                    <DialogDescription>
                        {ts.staffName || "Staff"} · {fmtDate(ts.periodStart)} –{" "}
                        {fmtDate(ts.periodEnd)}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2 text-xs">
                    <div className="grid grid-cols-2 gap-2 rounded-xl border bg-muted/20 p-3 sm:grid-cols-4">
                        <SummaryStat label="Status" value={STATUS_CONFIG[ts.status]?.label} />
                        <SummaryStat
                            label="Total Worked"
                            value={formatSecondsDuration(ts.workedSeconds)}
                            tone={TONE.worked}
                        />
                        <SummaryStat
                            label="Total Breaks"
                            value={formatSecondsDuration(ts.breakSeconds)}
                            tone={TONE.breaks}
                        />
                        <SummaryStat
                            label="Overtime Logged"
                            value={formatSecondsDuration(ts.overtimeSeconds)}
                            tone={TONE.overtime}
                        />
                    </div>

                    {attendances.length > 0 ? (
                        <div className="space-y-2">
                            <p className="font-semibold text-foreground">
                                Included Attendance Sessions ({attendances.length})
                            </p>
                            <div className="max-h-60 divide-y overflow-y-auto rounded-lg border">
                                {attendances.map((att) => (
                                    <AttendanceRow key={att.id} att={att} />
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">
                            No individual attendance items attached yet.
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}