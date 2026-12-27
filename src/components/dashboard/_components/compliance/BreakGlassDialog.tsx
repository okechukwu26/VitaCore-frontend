"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import { useGrantBreakGlassMutation } from "@/hooks/mutation/compliance";

interface BreakGlassDialogProps {
  open: boolean;
  patientId: string;
  patientName?: string;
  onClose: () => void;
  onGranted?: () => void;
}

export function BreakGlassDialog({
  open,
  patientId,
  patientName,
  onClose,
  onGranted,
}: BreakGlassDialogProps) {
  const grantMutation = useGrantBreakGlassMutation();
  const [reason, setReason] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("60");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (reason.trim().length < 10) return;

    grantMutation.mutate(
      {
        patientId,
        reason: reason.trim(),
        durationMinutes: Number(durationMinutes),
      },
      {
        onSuccess: () => {
          setReason("");
          onGranted?.();
          onClose();
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md shadow-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-semibold text-destructive">
            <AlertTriangle className="h-4 w-4" />
            Emergency break-glass access
          </DialogTitle>
          <DialogDescription>
            Request temporary emergency access to restricted clinical records
            {patientName ? ` for ${patientName}` : ""}. This action is
            permanently audited and alerts your tenant administrator.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="bgReason">Clinical justification (min 10 chars)</Label>
            <Textarea
              id="bgReason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Patient unconscious in ER; urgent allergy/HIV medication check required."
              rows={3}
              required
              minLength={10}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Access duration</Label>
            <Select value={durationMinutes} onValueChange={setDurationMinutes}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="60">1 hour (recommended)</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
                <SelectItem value="240">4 hours (maximum)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Patient ID</Label>
            <Input value={patientId} readOnly className="font-mono text-xs" />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={reason.trim().length < 10 || grantMutation.isPending}
            >
              {grantMutation.isPending
                ? "Granting..."
                : "Grant emergency access"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
