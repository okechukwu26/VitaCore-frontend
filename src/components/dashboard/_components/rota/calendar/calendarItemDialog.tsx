import type { ReactNode } from "react";
import { CalendarDays, CalendarOff, Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type {
    CalendarEventItem,
    CalendarLeaveItem,
    CalendarShiftItem,
} from "@/lib/api/calendar";
import { fmtClock, fmtDay, timeRange, type SelectedItem } from "./calendar-utils";

const HEADER = {
    SHIFT: { Icon: Clock, iconClass: "text-primary", title: "Shift Schedule Details" },
    LEAVE: { Icon: CalendarOff, iconClass: "text-amber-500", title: "Leave Application Details" },
    EVENT: { Icon: CalendarDays, iconClass: "text-purple-500", title: "Calendar Event" },
} as const;

function SummaryBox({ title, status, children }: { title: string; status?: string; children: ReactNode }) {
    return (
        <div className="space-y-1.5 rounded-xl border bg-muted/30 p-3.5">
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-foreground">{title}</span>
                {status && <Badge variant="outline">{status}</Badge>}
            </div>
            {children}
        </div>
    );
}

function ShiftDetails({ shift: s }: { shift: CalendarShiftItem }) {
    return (
        <div className="space-y-3 pt-2 text-xs">
            <SummaryBox title={s.title} status={s.status}>
                {s.staffName && (
                    <p className="font-medium text-muted-foreground">
                        Staff: {s.staffName}
                        {s.staffEmail && ` (${s.staffEmail})`}
                    </p>
                )}
                <p className="text-muted-foreground">Date: {fmtDay(s.date)}</p>
                <p className="font-semibold text-foreground">
                    Shift Timing: {timeRange(s.startsAt, s.endsAt)}
                </p>
            </SummaryBox>

            <div className="space-y-1 text-muted-foreground">
                <p><strong>Location:</strong> {s.locationName || "Main Facility"}</p>
                <p><strong>Department:</strong> {s.departmentName || "General Ward"}</p>
                {s.wardOrLocation && (
                    <p><strong>Ward / Station:</strong> {s.wardOrLocation}</p>
                )}
            </div>
        </div>
    );
}

function LeaveDetails({ leave: l }: { leave: CalendarLeaveItem }) {
    return (
        <div className="space-y-3 pt-2 text-xs">
            <SummaryBox title={l.title} status={l.status}>
                {l.staffName && (
                    <p className="font-medium text-muted-foreground">Staff: {l.staffName}</p>
                )}
                <p className="text-muted-foreground">
                    Dates: {fmtDay(l.startDate)} → {fmtDay(l.endDate)} ({l.daysCount} working days)
                </p>
            </SummaryBox>

            {l.reason && (
                <div className="space-y-1 rounded-xl bg-muted/40 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground">
                        Reason
                    </p>
                    <p className="text-muted-foreground">{l.reason}</p>
                </div>
            )}

            {l.reviewNote && (
                <div className="space-y-1 rounded-xl border border-primary/30 bg-primary/5 p-3">
                    <p className="flex items-center gap-1 font-semibold text-primary">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Supervisor Feedback
                    </p>
                    <p className="text-foreground">{l.reviewNote}</p>
                </div>
            )}
        </div>
    );
}

function EventDetails({ event: e }: { event: CalendarEventItem }) {
    return (
        <div className="space-y-3 pt-2 text-xs">
            <SummaryBox title={e.title}>
                <p className="text-muted-foreground">
                    Starts: {fmtDay(e.startsAt)}, {fmtClock(e.startsAt)}
                </p>
            </SummaryBox>
        </div>
    );
}

// Mount only while an item is selected
export function CalendarItemDialog({
    selected,
    onClose,
}: {
    selected: SelectedItem;
    onClose: () => void;
}) {
    const { Icon, iconClass, title } = HEADER[selected.type];

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                        <Icon className={`h-5 w-5 ${iconClass}`} />
                        <span>{title}</span>
                    </DialogTitle>
                </DialogHeader>

                {selected.type === "SHIFT" && <ShiftDetails shift={selected.item} />}
                {selected.type === "LEAVE" && <LeaveDetails leave={selected.item} />}
                {selected.type === "EVENT" && <EventDetails event={selected.item} />}
            </DialogContent>
        </Dialog>
    );
}