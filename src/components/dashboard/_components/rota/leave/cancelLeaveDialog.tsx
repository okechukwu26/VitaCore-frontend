import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useCancelLeaveMutation } from "@/hooks/mutation/leave";
import type { LeaveRequestRecord } from "@/lib/api/leave";
import { fmtRange } from "./leave-utils";

export function CancelLeaveDialog({
    leave,
    onClose,
}: {
    leave: LeaveRequestRecord;
    onClose: () => void;
}) {
    const cancel = useCancelLeaveMutation();

    return (
        <Dialog
            open
            onOpenChange={(open) => !open && !cancel.isPending && onClose()}
        >
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>Cancel leave request?</DialogTitle>
                    <DialogDescription className="text-xs">
                        Your pending request for {fmtRange(leave.startDate, leave.endDate)} will
                        be withdrawn. You can submit a new one later.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={onClose} disabled={cancel.isPending}>
                        Keep request
                    </Button>
                    <Button
                        variant="destructive"
                        disabled={cancel.isPending}
                        onClick={() => cancel.mutate(leave.id, { onSuccess: onClose })}
                    >
                        {cancel.isPending ? "Cancelling…" : "Cancel request"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}