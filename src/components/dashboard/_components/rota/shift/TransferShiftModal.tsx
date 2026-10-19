// components/rota/TransferShiftModal.tsx
"use client";

import { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useActiveRotaStaffQuery } from "@/hooks/query/rota";
import { useTransferShiftMutation } from "@/hooks/mutation/shift";
import type { StaffShift } from "@/lib/api/shift";
import { ArrowRightLeft, Calendar, Clock, MapPin, UserCheck, AlertCircle } from "lucide-react";

interface TransferShiftModalProps {
  shift: StaffShift | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function TransferShiftModal({
  shift,
  open,
  onOpenChange,
  onSuccess,
}: TransferShiftModalProps) {
  const [targetUserId, setTargetUserId] = useState<string>("");
  const [transferNotes, setTransferNotes] = useState<string>("");

  const { data: staffList = [], isLoading: isLoadingStaff } = useActiveRotaStaffQuery(
    shift?.departmentId || undefined,
    shift?.locationId || undefined,
  );

  const transferMutation = useTransferShiftMutation();

  // Exclude the currently assigned staff member
  const availableColleagues = staffList.filter((s) => s.userId !== shift?.userId);

  const handleTransfer = async () => {
    if (!shift || !targetUserId) return;

    try {
      await transferMutation.mutateAsync({
        shiftId: shift.id,
        targetUserId,
        transferNotes: transferNotes.trim() || undefined,
      });

      setTargetUserId("");
      setTransferNotes("");
      onOpenChange(false);
      onSuccess?.();
    } catch {
      // Error toast is handled by mutation
    }
  };

  if (!shift) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 text-primary">
            <ArrowRightLeft className="h-5 w-5" />
            <DialogTitle className="text-lg font-bold">Transfer Duty Shift</DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Directly reassign this shift to an eligible colleague. The system will verify that the target staff member has no overlapping shifts.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Shift summary banner */}
          <div className="rounded-xl border border-border/80 bg-muted/40 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between font-semibold text-foreground">
              <span>{shift.shiftTemplateName || shift.shiftType}</span>
              <span className="text-muted-foreground">Currently: {shift.staffName || "Assigned Staff"}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                {new Date(shift.shiftDate).toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-primary" />
                {shift.startTime} – {shift.endTime}
              </span>
              {(shift.locationName || shift.wardOrLocation) && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {shift.locationName || shift.wardOrLocation}
                </span>
              )}
            </div>
          </div>

          {/* Colleague selection */}
          <div className="space-y-1.5">
            <Label htmlFor="target-colleague" className="text-xs font-semibold">
              Select Eligible Colleague <span className="text-destructive">*</span>
            </Label>
            <Select value={targetUserId} onValueChange={setTargetUserId}>
              <SelectTrigger id="target-colleague" className="text-xs">
                <SelectValue placeholder={isLoadingStaff ? "Loading staff..." : "Choose staff member..."} />
              </SelectTrigger>
              <SelectContent>
                {availableColleagues.length === 0 ? (
                  <div className="p-3 text-center text-xs text-muted-foreground">
                    No colleagues available in this location/department
                  </div>
                ) : (
                  availableColleagues.map((member) => {
                    const isDoctor =
                      /doctor|physician|surgeon|consultant|specialist/i.test(
                        `${member.role} ${member.jobTitle || ""} ${member.specialty || ""}`,
                      );
                    const fullName = `${member.firstName} ${member.lastName}`.trim();
                    const displayName =
                      isDoctor && !fullName.toLowerCase().startsWith("dr")
                        ? `Dr. ${fullName}`
                        : fullName;
                    return (
                      <SelectItem key={member.userId} value={member.userId} className="text-xs">
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="font-semibold text-foreground">
                            {displayName}
                          </span>
                          <span className="text-muted-foreground text-[11px]">
                            • {member.role || "Clinical Staff"}
                            {member.departmentName ? ` (${member.departmentName})` : ""}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Transfer notes */}
          <div className="space-y-1.5">
            <Label htmlFor="transfer-notes" className="text-xs font-semibold">
              Transfer Notes / Reason (Optional)
            </Label>
            <Textarea
              id="transfer-notes"
              value={transferNotes}
              onChange={(e) => setTransferNotes(e.target.value)}
              placeholder="e.g. Clinical ward coverage handover, schedule rebalance..."
              rows={2}
              className="text-xs resize-none"
            />
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-2.5 text-[11px] text-amber-800 dark:text-amber-300 border border-amber-500/20">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              Once transferred, the shift will immediately appear on the recipient's roster as their active duty entry without requiring acceptance.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={transferMutation.isPending}
            className="text-xs"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleTransfer}
            disabled={!targetUserId || transferMutation.isPending}
            className="gap-1.5 text-xs font-semibold"
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            {transferMutation.isPending ? "Transferring..." : "Confirm Transfer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
