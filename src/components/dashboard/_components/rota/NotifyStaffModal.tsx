// components/rota/NotifyStaffModal.tsx
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Mail } from "lucide-react";

interface NotifyStaffModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dateRange: { start: string; end: string };
  shiftsCount: number;
  onSend: () => void;
  isSending: boolean;
}

export function NotifyStaffModal({
  open,
  onOpenChange,
  dateRange,
  shiftsCount,
  onSend,
  isSending,
}: NotifyStaffModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <Mail className="w-5 h-5 text-primary" />
            <span>Broadcast Published Duty Roster</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Email each staff member their personalized schedule summary for the
            selected period.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="p-3 bg-muted/30 rounded-lg border text-xs space-y-1">
            <div className="font-semibold text-foreground">
              Period: {dateRange.start} to {dateRange.end}
            </div>
            <div className="text-muted-foreground">
              Total shifts in view: {shiftsCount}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={onSend}
              disabled={isSending}
              className="font-semibold gap-2"
            >
              <Mail className="w-4 h-4" />
              {isSending ? "Dispatching Emails..." : "Send Emails Now"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
