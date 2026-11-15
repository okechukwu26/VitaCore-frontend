import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LeaveRequestRecord } from "@/lib/api/leave";
import { LeaveStatusBadge, LeaveTypeBadge } from "./leaveBadges";
import { dayLabel, fmtRange, staffEmailOf, staffNameOf } from "./leave-utils";

const HEADERS = [
    "Staff member",
    "Leave type",
    "Dates",
    "Duration",
    "Department",
    "Status",
];

const HEAD_CELL =
    "px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground";

function StaffLeaveRow({
    leave,
    onReview,
}: {
    leave: LeaveRequestRecord;
    onReview: (leave: LeaveRequestRecord) => void;
}) {
    const pending = leave.status === "PENDING";
    const dept = leave.department?.name || leave.departmentName || "—";
    const location = leave.location?.name;

    return (
        <tr className="hover:bg-muted/40">
            <td className="px-4 py-3">
                <p className="text-sm font-medium">{staffNameOf(leave)}</p>
                <p className="text-xs text-muted-foreground">{staffEmailOf(leave)}</p>
            </td>
            <td className="px-4 py-3">
                <LeaveTypeBadge type={leave.leaveType} compact />
            </td>
            <td className="whitespace-nowrap px-4 py-3 text-sm tabular-nums">
                {fmtRange(leave.startDate, leave.endDate, "→")}
            </td>
            <td className="whitespace-nowrap px-4 py-3 text-sm tabular-nums">
                {dayLabel(leave.daysCount)}
            </td>
            <td className="px-4 py-3 text-sm">
                <p>{dept}</p>
                {location && (
                    <p className="text-xs text-muted-foreground">{location}</p>
                )}
            </td>
            <td className="px-4 py-3">
                <LeaveStatusBadge status={leave.status} compact />
            </td>
            <td className="px-4 py-3 text-right">
                <Button
                    size="sm"
                    variant={pending ? "outline" : "ghost"}
                    onClick={() => onReview(leave)}
                    className="h-9"
                >
                    {pending ? "Review" : "Details"}
                    <span className="sr-only"> leave for {staffNameOf(leave)}</span>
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
            <div
                role="status"
                className="flex items-center justify-center gap-2 rounded-lg border bg-card py-12 text-sm text-muted-foreground"
            >
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Loading staff leave requests…
            </div>
        );
    }

    if (leaves.length === 0) {
        return (
            <div className="flex flex-col items-center rounded-lg border bg-card px-6 py-12 text-center">
                <div className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold">No leave requests</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Nothing matches the current filters.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-lg border bg-card">
            <table className="w-full min-w-[820px] text-left">
                <thead className="border-b bg-muted/50">
                    <tr>
                        {HEADERS.map((h) => (
                            <th key={h} className={HEAD_CELL}>
                                {h}
                            </th>
                        ))}
                        <th className={`${HEAD_CELL} text-right`}>
                            <span className="sr-only">Actions</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {leaves.map((leave) => (
                        <StaffLeaveRow key={leave.id} leave={leave} onReview={onReview} />
                    ))}
                </tbody>
            </table>
        </div>
    );
}