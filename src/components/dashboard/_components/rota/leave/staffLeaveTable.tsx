import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { LeaveRequestRecord } from "@/lib/api/leave";
import { LeaveStatusBadge, LeaveTypeBadge } from "./leaveBadges";
import { dayLabel, fmtRange, staffEmailOf, staffNameOf } from "./leave-utils";

const HEADERS = [
    "Staff Member",
    "Leave Type",
    "Requested Dates",
    "Duration",
    "Location / Dept",
    "Status",
];

function StaffLeaveRow({
    leave,
    onReview,
}: {
    leave: LeaveRequestRecord;
    onReview: (leave: LeaveRequestRecord) => void;
}) {
    const pending = leave.status === "PENDING";
    const dept = leave.department?.name || leave.departmentName || "—";

    return (
        <tr className="transition-colors hover:bg-muted/20">
            <td className="p-3.5">
                <p className="font-semibold text-foreground">{staffNameOf(leave)}</p>
                <p className="text-[11px] text-muted-foreground">{staffEmailOf(leave)}</p>
            </td>
            <td className="p-3.5">
                <LeaveTypeBadge type={leave.leaveType} compact />
            </td>
            <td className="whitespace-nowrap p-3.5 font-medium">
                {fmtRange(leave.startDate, leave.endDate, "→")}
            </td>
            <td className="p-3.5 font-bold text-primary">{dayLabel(leave.daysCount)}</td>
            <td className="p-3.5 text-muted-foreground">
                {dept}
                {leave.location?.name ? ` • ${leave.location.name}` : ""}
            </td>
            <td className="p-3.5">
                <LeaveStatusBadge status={leave.status} compact />
            </td>
            <td className="p-3.5 text-right">
                <Button
                    size="sm"
                    variant={pending ? "default" : "outline"}
                    onClick={() => onReview(leave)}
                    className="h-7 gap-1.5 text-xs font-semibold"
                >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {pending ? "Review / Adjust" : "Details"}
                </Button>
            </td>
        </tr>
    );
}

interface Props {
    leaves: LeaveRequestRecord[];
    loading: boolean;
    onReview: (leave: LeaveRequestRecord) => void;
}

export function StaffLeaveTable({ leaves, loading, onReview }: Props) {
    if (loading) {
        return (
            <div className="py-12 text-center text-sm text-muted-foreground">
                Loading staff leave requests…
            </div>
        );
    }

    if (leaves.length === 0) {
        return (
            <Card className="border-dashed p-12 text-center shadow-xs">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600/60" />
                <h3 className="mt-3 font-semibold text-foreground">No leave requests found</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                    Nothing matches the current filters.
                </p>
            </Card>
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-border/70 bg-card shadow-xs">
            <table className="w-full min-w-[820px] text-left text-xs">
                <thead className="border-b bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <tr>
                        {HEADERS.map((h) => (
                            <th key={h} className="p-3.5">
                                {h}
                            </th>
                        ))}
                        <th className="p-3.5 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                    {leaves.map((leave) => (
                        <StaffLeaveRow key={leave.id} leave={leave} onReview={onReview} />
                    ))}
                </tbody>
            </table>
        </div>
    );
}