"use client";

import { useEffect, useState } from "react";
import { Clock, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useRequestAppointmentChangeMutation,
  useRescheduleAppointmentMutation,
} from "@/hooks/mutation/appointments";
import type { Appointment } from "@/interface/appointment";

interface RescheduleAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Appointment | null;
  onSuccess?: () => void;
}

export function RescheduleAppointmentDialog({
  open,
  onOpenChange,
  appointment,
  onSuccess,
}: RescheduleAppointmentDialogProps) {
  const [scheduledAt, setScheduledAt] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [requestApproval, setRequestApproval] = useState(false);

  useEffect(() => {
    if (appointment) {
      if (appointment.scheduledAt) {
        // Format ISO date for datetime-local input (YYYY-MM-DDTHH:MM)
        const date = new Date(appointment.scheduledAt);
        const offset = date.getTimezoneOffset() * 60000;
        const localISOTime = new Date(date.getTime() - offset)
          .toISOString()
          .slice(0, 16);
        setScheduledAt(localISOTime);
      }
      setDurationMinutes(appointment.durationMinutes || 30);
    }
  }, [appointment]);

  const rescheduleMutation = useRescheduleAppointmentMutation(
    appointment?.id ?? "",
    {
      onSuccess: () => {
        onOpenChange(false);
        if (onSuccess) onSuccess();
      },
    }
  );
  const requestChangeMutation = useRequestAppointmentChangeMutation(
    appointment?.id ?? "",
    {
      onSuccess: () => {
        onOpenChange(false);
        if (onSuccess) onSuccess();
      },
    },
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!appointment || !scheduledAt) {
      toast.error("Please select a new date and time");
      return;
    }

    if (requestApproval) {
      requestChangeMutation.mutate({
        proposedAt: new Date(scheduledAt).toISOString(),
        durationMinutes: Number(durationMinutes) || 30,
      });
    } else {
      rescheduleMutation.mutate({
        scheduledAt: new Date(scheduledAt).toISOString(),
        durationMinutes: Number(durationMinutes) || 30,
      });
    }
  }

  const patientName = `${appointment?.patient?.firstName ?? ""} ${
    appointment?.patient?.lastName ?? ""
  }`.trim() || "Patient";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <RotateCcw className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold">
                  Reschedule Appointment
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Update consultation date/time for{" "}
                  <span className="font-semibold text-foreground">
                    {patientName}
                  </span>
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs font-semibold">
                <Clock className="size-3.5 text-primary" />
                New Date & Time <span className="text-destructive">*</span>
              </Label>
              <Input
                type="datetime-local"
                className="h-10 rounded-xl bg-background/70 text-xs"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                disabled={rescheduleMutation.isPending}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs font-semibold">
                <Clock className="size-3.5 text-primary" />
                Session Duration
              </Label>
              <Select
                value={String(durationMinutes)}
                onValueChange={(val) => setDurationMinutes(Number(val))}
                disabled={rescheduleMutation.isPending}
              >
                <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/70 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">1 Hour</SelectItem>
                  <SelectItem value="90">1.5 Hours</SelectItem>
                  <SelectItem value="120">2 Hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <label className="flex cursor-pointer gap-2 rounded-xl border border-border/60 bg-muted/30 p-3 text-xs">
              <input
                type="checkbox"
                checked={requestApproval}
                onChange={(event) => setRequestApproval(event.target.checked)}
                disabled={rescheduleMutation.isPending || requestChangeMutation.isPending}
                className="mt-0.5 size-3.5"
              />
              <span>
                <span className="block font-semibold text-foreground">Ask the patient to approve this new time</span>
                <span className="text-muted-foreground">The existing appointment and calendars stay unchanged until the patient accepts.</span>
              </span>
            </label>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
              disabled={rescheduleMutation.isPending || requestChangeMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={rescheduleMutation.isPending || requestChangeMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold shadow-md hover:shadow-lg"
            >
              {rescheduleMutation.isPending || requestChangeMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Saving Changes...
                </>
              ) : (
                requestApproval ? "Send Approval Request" : "Confirm Reschedule"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
