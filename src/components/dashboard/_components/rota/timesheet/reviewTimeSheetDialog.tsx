import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useReviewTimesheetMutation } from "@/hooks/mutation/timesheet";
import type { TimesheetRecord } from "@/lib/api/timesheet";
import { fmtDate } from "../attendance/attendance-utils";
import { SummaryStat } from "./timeSheetMatrix";
import { TONE, formatSecondsDuration } from "./timesheet-utils";

type Decision = "APPROVED" | "REJECTED";

// Mount only while reviewing, so decision and note reset on every open
export function ReviewTimesheetDialog({
    timesheet: ts,
    onClose,
}: {
    timesheet: TimesheetRecord;
    onClose: () => void;
}) {
    const review = useReviewTimesheetMutation();
    const [decision, setDecision] = useState<Decision>("APPROVED");
    const [note, setNote] = useState("");
    const [touched, setTouched] = useState(false);

    const noteMissing = decision === "REJECTED" && !note.trim();

    const handleConfirm = () => {
        setTouched(true);
        if (noteMissing) return;
        review.mutate(
            { id: ts.id, status: decision, reviewNote: note.trim() || undefined },
            { onSuccess: onClose },
        );
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => !open && !review.isPending && onClose()}
        >
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Supervisor Timesheet Clearance</DialogTitle>
                    <DialogDescription>
                        Clear or reject the timesheet submitted by {ts.staffName || "staff"}{" "}
                        for {fmtDate(ts.periodStart)} – {fmtDate(ts.periodEnd)}.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2 text-xs">
                    <div className="grid grid-cols-3 gap-2 rounded-lg border bg-muted p-3">
                        <SummaryStat label="Shifts" value={ts.shiftsWorked} />
                        <SummaryStat
                            label="Worked Hours"
                            value={formatSecondsDuration(ts.workedSeconds)}
                            tone={TONE.worked}
                        />
                        <SummaryStat
                            label="Overtime"
                            value={formatSecondsDuration(ts.overtimeSeconds)}
                            tone={TONE.overtime}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Clearance Decision</Label>
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                type="button"
                                variant={decision === "APPROVED" ? "default" : "outline"}
                                className={
                                    decision === "APPROVED"
                                        ? "bg-success-subtle text-success hover:bg-success-subtle"
                                        : ""
                                }
                                onClick={() => setDecision("APPROVED")}
                            >
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Approve Timesheet
                            </Button>
                            <Button
                                type="button"
                                variant={decision === "REJECTED" ? "default" : "outline"}
                                className={
                                    decision === "REJECTED"
                                        ? "bg-destructive-subtle text-destructive hover:bg-destructive-subtle"
                                        : ""
                                }
                                onClick={() => setDecision("REJECTED")}
                            >
                                <XCircle className="mr-2 h-4 w-4" />
                                Reject & Unlock
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reviewNote">
                            Supervisor Review Notes / Instructions
                        </Label>
                        <Textarea
                            id="reviewNote"
                            rows={3}
                            maxLength={1000}
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            className={touched && noteMissing ? "border-destructive" : ""}
                            placeholder={
                                decision === "REJECTED"
                                    ? "Explain why it was rejected and what attendance adjustments are required…"
                                    : "Add approval note or payroll memo (optional)…"
                            }
                        />
                        {touched && noteMissing && (
                            <p className="text-xs text-destructive">
                                A note is required when rejecting.
                            </p>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={review.isPending}>
                        Cancel
                    </Button>
                    <Button onClick={handleConfirm} disabled={review.isPending}>
                        {review.isPending ? "Submitting…" : "Confirm Clearance"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}