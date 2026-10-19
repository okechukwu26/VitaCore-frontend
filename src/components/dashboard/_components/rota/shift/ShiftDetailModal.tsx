// components/rota/ShiftDetailModal.tsx
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import type { StaffShift } from "@/lib/api/rota";
import { ArrowLeftRight, ArrowRightLeft, Trash2 } from "lucide-react";
import { AttendanceSection } from "../attendance/AttendanceSection";
import { getShiftTypeBadge, getStatusBadge } from "./shift-badges";
import { TransferShiftModal } from "./TransferShiftModal";

interface ShiftDetailModalProps {
  shift: StaffShift | null;
  onOpenChange: (open: boolean) => void;
  onDelete: (shiftId: string) => void;
  isDeleting: boolean;
  onRequestSwap?: (shift: StaffShift) => void;
  onTransferSuccess?: () => void;
}

export function ShiftDetailModal({
  shift,
  onOpenChange,
  onDelete,
  isDeleting,
  onRequestSwap,
  onTransferSuccess,
}: ShiftDetailModalProps) {
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  const canSwap =
    shift &&
    (shift.status === "SCHEDULED" || shift.status === "CONFIRMED") &&
    Boolean(onRequestSwap);

  const canTransfer =
    shift && (shift.status === "SCHEDULED" || shift.status === "CONFIRMED");

  return (
    <Dialog
      open={!!shift}
      onOpenChange={(open) => !open && onOpenChange(false)}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center justify-between">
            <span>Duty Shift Details</span>
            {shift &&
              getShiftTypeBadge(
                shift.shiftType,
                shift.shiftTemplateName,
                shift.shiftColor,
              )}
          </DialogTitle>
        </DialogHeader>

        {shift && (
          <div className="space-y-4 pt-2 text-sm">
            <div className="p-4 bg-muted/30 rounded-xl border space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs">Staff:</span>
                <span className="font-bold text-foreground">
                  {shift.staffName || "Staff Member"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs">Date:</span>
                <span className="font-semibold text-foreground">
                  {new Date(shift.shiftDate).toLocaleDateString(undefined, {
                    dateStyle: "full",
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs">Time:</span>
                <span className="font-semibold text-primary">
                  {shift.startTime} – {shift.endTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-xs">Location:</span>
                <span className="text-foreground">
                  {shift.locationName ||
                    shift.wardOrLocation ||
                    "General Facility"}
                </span>
              </div>
              {shift.departmentName && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs">Dept:</span>
                  <span className="text-foreground">
                    {shift.departmentName}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-xs">Status:</span>
                <span>{getStatusBadge(shift.status)}</span>
              </div>
            </div>

            {/* key resets the expanded state when a different shift opens */}
            <AttendanceSection key={shift.id} records={shift.attendance} />

            {shift.notes && (
              <div className="p-3 bg-muted/20 rounded-xl border text-xs">
                <span className="font-semibold block mb-1">Notes:</span>
                <span className="text-muted-foreground">{shift.notes}</span>
              </div>
            )}

            <DialogFooter className="flex flex-row justify-between w-full pt-2">
              <div className="flex items-center gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onDelete(shift.id)}
                  disabled={isDeleting}
                >
                  <Trash2 className="w-4 h-4 mr-1.5" />
                  Remove Shift
                </Button>

                {canSwap && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-primary hover:bg-primary/10 gap-1.5"
                    onClick={() => {
                      onRequestSwap?.(shift);
                      onOpenChange(false);
                    }}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Request Swap
                  </Button>
                )}

                {canTransfer && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-primary border-primary/30 hover:bg-primary/10 gap-1.5"
                    onClick={() => setIsTransferOpen(true)}
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    Transfer Shift
                  </Button>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
            </DialogFooter>
          </div>
        )}

        <TransferShiftModal
          shift={shift}
          open={isTransferOpen}
          onOpenChange={setIsTransferOpen}
          onSuccess={() => {
            onTransferSuccess?.();
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
