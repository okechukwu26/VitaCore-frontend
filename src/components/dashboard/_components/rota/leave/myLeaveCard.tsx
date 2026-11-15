import { ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type { LeaveRequestRecord } from "@/lib/api/leave";
import { LeaveStatusBadge, LeaveTypeBadge } from "./leaveBadges";
import { dayLabel, fmtRange, reviewerNameOf } from "./leave-utils";

interface Props {
    leave: LeaveRequestRecord;
    onCancel: (leave: LeaveRequestRecord) => void;
}

export function MyLeaveCard({ leave, onCancel }: Props) {
    const reviewer = reviewerNameOf(leave);

    return (
        <Card className="flex flex-col justify-between overflow-hidden border-border shadow-xs transition-all hover:border-primary">
            <div>
                <div className="h-1.5 bg-primary/70" />
                <CardHeader className="p-4 pb-2">
                    <div className="flex items-start justify-between gap-2">
                        <LeaveTypeBadge type={leave.leaveType} />
                        <LeaveStatusBadge status={leave.status} />
                    </div>
                    <CardTitle className="mt-2 text-sm font-bold text-foreground">
                        {fmtRange(leave.startDate, leave.endDate)}
                    </CardTitle>
                    <CardDescription className="text-xs font-medium text-primary">
                        {leave.daysCount} working {leave.daysCount === 1 ? "day" : "days"}
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 p-4 pt-0">
                    {leave.reason && (
                        <div className="rounded-lg bg-muted/40 p-2.5 text-xs text-muted-foreground">
                            <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                                Reason
                            </p>
                            <p className="line-clamp-2">{leave.reason}</p>
                        </div>
                    )}

                    {leave.reviewNote && (
                        <div
                            className={`rounded-lg border p-2.5 text-xs ${leave.status === "REJECTED"
                                ? "border-destructive bg-destructive-subtle text-destructive dark:border-destructive dark:bg-destructive-subtle dark:text-destructive"
                                : "border-success bg-success-subtle text-success dark:border-success dark:bg-success-subtle dark:text-success"
                                }`}
                        >
                            <p className="flex items-center gap-1 text-xs font-semibold">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Supervisor Note{reviewer ? ` (${reviewer})` : ""}
                            </p>
                            <p className="mt-0.5 whitespace-pre-wrap">{leave.reviewNote}</p>
                        </div>
                    )}
                </CardContent>
            </div>

            {leave.status === "PENDING" && (
                <div className="p-4 pt-0">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onCancel(leave)}
                        className="w-full gap-1.5 text-xs font-medium text-destructive hover:bg-destructive-subtle hover:text-destructive"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        Cancel Request
                    </Button>
                </div>
            )}
        </Card>
    );
}