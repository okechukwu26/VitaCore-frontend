import { useState } from "react";
import { Check, Edit2, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useReviewLeaveMutation } from "@/hooks/mutation/leave";
import type { LeaveRequestRecord } from "@/lib/api/leave";
import { LeaveStatusBadge, LeaveTypeBadge } from "./leaveBadges";
import {
    dateKey,
    dayLabel,
    fmtRange,
    reviewerNameOf,
    staffNameOf,
} from "./leave-utils";

type Decision = "APPROVED" | "REJECTED";

function LeaveRecap({ leave }: { leave: LeaveRequestRecord }) {
    return (
        <div className="space-y-2 rounded-lg border bg-muted p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-foreground">{staffNameOf(leave)}</span>
                <LeaveTypeBadge type={leave.leaveType} compact />
            </div>
            <p className="text-muted-foreground">
                Requested: {fmtRange(leave.startDate, leave.endDate)} (
                {dayLabel(leave.daysCount)})
            </p>
            {leave.reason && <p className="italic text-foreground">"{leave.reason}"</p>}
        </div>
    );
}

// Mount only while reviewing. Already-decided requests open read-only.
export function ReviewLeaveDialog({
    leave,
    onClose,
}: {
    leave: LeaveRequestRecord;
    onClose: () => void;
}) {
    const review = useReviewLeaveMutation();
    const pending = leave.status === "PENDING";
    const originalStart = dateKey(leave.startDate);
    const originalEnd = dateKey(leave.endDate);

    const [decision, setDecision] = useState<Decision>("APPROVED");
    const [note, setNote] = useState("");
    const [start, setStart] = useState(originalStart);
    const [end, setEnd] = useState(originalEnd);
    const [touched, setTouched] = useState(false);

    const approving = decision === "APPROVED";
    const rangeInvalid = approving && end < start;
    const noteMissing = !approving && !note.trim();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setTouched(true);
        if (rangeInvalid || noteMissing) return;

        review.mutate(
            {
                id: leave.id,
                payload: {
                    status: decision,
                    reviewNote: note.trim() || undefined,
                    // adjusted dates only make sense when approving
                    adjustedStartDate: approving && start !== originalStart ? start : undefined,
                    adjustedEndDate: approving && end !== originalEnd ? end : undefined,
                },
            },
            { onSuccess: onClose },
        );
    };

    const reviewer = reviewerNameOf(leave);

    return (
        <Dialog
            open
            onOpenChange={(open) => !open && !review.isPending && onClose()}
        >
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                        <ShieldCheck className="h-5 w-5 text-primary" />
                        <span>{pending ? "Review Staff Leave Request" : "Leave Request Details"}</span>
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        {pending
                            ? "Approve, reject, or adjust start/end dates with supervisory feedback."
                            : "This request has already been decided."}
                    </DialogDescription>
                </DialogHeader>

                {!pending ? (
                    <div className="space-y-3 pt-2">
                        <LeaveRecap leave={leave} />
                        <div className="space-y-2 rounded-lg border p-3.5 text-xs">
                            <div className="flex items-center justify-between gap-2">
                                <LeaveStatusBadge status={leave.status} compact />
                                {reviewer && (
                                    <span className="text-muted-foreground">by {reviewer}</span>
                                )}
                            </div>
                            {leave.reviewNote && (
                                <p className="whitespace-pre-wrap text-foreground">{leave.reviewNote}</p>
                            )}
                        </div>
                        <DialogFooter className="pt-2">
                            <Button variant="outline" onClick={onClose}>
                                Close
                            </Button>
                        </DialogFooter>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                        <LeaveRecap leave={leave} />

                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">Decision</Label>
                            <div className="grid grid-cols-2 gap-3">
                                <Button
                                    type="button"
                                    variant={approving ? "default" : "outline"}
                                    onClick={() => setDecision("APPROVED")}
                                    className={`gap-2 font-semibold ${approving ? "bg-success-subtle text-success hover:bg-success-subtle" : ""
                                        }`}
                                >
                                    <Check className="h-4 w-4" />
                                    Approve
                                </Button>
                                <Button
                                    type="button"
                                    variant={!approving ? "default" : "outline"}
                                    onClick={() => setDecision("REJECTED")}
                                    className={`gap-2 font-semibold ${!approving ? "bg-destructive-subtle text-destructive hover:bg-destructive-subtle" : ""
                                        }`}
                                >
                                    <X className="h-4 w-4" />
                                    Reject
                                </Button>
                            </div>
                        </div>

                        {approving && (
                            <div className="space-y-3 rounded-lg border border-primary bg-accent p-3.5">
                                <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                                    <Edit2 className="h-3.5 w-3.5" />
                                    <span>Adjust Approved Date Range (Optional)</span>
                                </p>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <Label className="text-xs text-muted-foreground">
                                            Adjusted Start Date
                                        </Label>
                                        <Input
                                            type="date"
                                            value={start}
                                            onChange={(e) => {
                                                setStart(e.target.value);
                                                if (end < e.target.value) setEnd(e.target.value);
                                            }}
                                            className="bg-background"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs text-muted-foreground">
                                            Adjusted End Date
                                        </Label>
                                        <Input
                                            type="date"
                                            value={end}
                                            min={start}
                                            onChange={(e) => setEnd(e.target.value)}
                                            className="bg-background"
                                        />
                                    </div>
                                </div>
                                {touched && rangeInvalid && (
                                    <p className="text-xs text-destructive">
                                        End date can't be before the start date.
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                Supervisor Feedback / Review Note
                                {!approving && <span className="text-destructive"> *</span>}
                            </Label>
                            <Textarea
                                placeholder={
                                    approving
                                        ? "Approval conditions or coverage instructions (optional)…"
                                        : "Explain why this request is being rejected…"
                                }
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                maxLength={1000}
                                className={`min-h-[80px] ${touched && noteMissing ? "border-destructive" : ""}`}
                            />
                            {touched && noteMissing && (
                                <p className="text-xs text-destructive">
                                    A note is required when rejecting.
                                </p>
                            )}
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                disabled={review.isPending}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={review.isPending} className="font-semibold">
                                {review.isPending
                                    ? "Submitting Decision…"
                                    : `Confirm ${approving ? "Approval" : "Rejection"}`}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}