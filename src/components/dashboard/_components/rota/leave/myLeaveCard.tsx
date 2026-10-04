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
        <Card className="flex flex-col justify-between overflow-hidden border-border/70 shadow-xs transition-all hover:border-primary/40">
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
                            <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
                                Reason
                            </p>
                            <p className="line-clamp-2">{leave.reason}</p>
                        </div>
                    )}

                    {leave.reviewNote && (
                        <div
                            className={`rounded-lg border p-2.5 text-xs ${leave.status === "REJECTED"
                                ? "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200"
                                : "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-200"
                                }`}
                        >
                            <p className="flex items-center gap-1 text-[11px] font-semibold">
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
                        className="w-full gap-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        Cancel Request
                    </Button>
                </div>
            )}
        </Card>
    );
}