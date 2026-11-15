"use client";

import { useState } from "react";
import { XCircle, Loader2 } from "lucide-react";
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
import { useCancelAppointmentMutation } from "@/hooks/mutation/appointments";
import type { Appointment } from "@/interface/appointment";

interface CancelAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Appointment | null;
  onSuccess?: () => void;
}

export function CancelAppointmentDialog({
  open,
  onOpenChange,
  appointment,
  onSuccess,
}: CancelAppointmentDialogProps) {
  const [reason, setReason] = useState("");

  const cancelMutation = useCancelAppointmentMutation(appointment?.id ?? "", {
    onSuccess: () => {
      onOpenChange(false);
      setReason("");
      if (onSuccess) onSuccess();
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!appointment) return;
    cancelMutation.mutate(reason.trim() || undefined);
  }

  const patientName = `${appointment?.patient?.firstName ?? ""} ${
    appointment?.patient?.lastName ?? ""
  }`.trim() || "Patient";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-lg p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <div className="flex items-center gap-2 text-destructive">
              <div className="flex size-9 items-center justify-center rounded-lg bg-destructive-subtle text-destructive">
                <XCircle className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-destructive">
                  Cancel Appointment
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Are you sure you want to cancel the appointment for{" "}
                  <span className="font-semibold text-foreground">
                    {patientName}
                  </span>
                  ?
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label className="text-xs font-semibold">
              Cancellation Reason (Optional)
            </Label>
            <Textarea
              placeholder="e.g. Patient called to cancel, Physician unavailable, Rescheduled to another date..."
              className="rounded-lg bg-background/70 text-xs min-h-[80px]"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={cancelMutation.isPending}
              rows={3}
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-lg"
              disabled={cancelMutation.isPending}
            >
              Keep Appointment
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={cancelMutation.isPending}
              className="rounded-lg"
            >
              {cancelMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Cancelling...
                </>
              ) : (
                "Confirm Cancel"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
