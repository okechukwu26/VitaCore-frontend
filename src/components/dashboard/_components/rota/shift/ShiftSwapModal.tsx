// components/rota/ShiftSwapModal.tsx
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRequestShiftSwapMutation } from "@/hooks/mutation/shift";
import { useActiveRotaStaffQuery } from "@/hooks/query/rota";
import { useMyShiftsQuery } from "@/hooks/query/shift";
import type { StaffShift } from "@/lib/api/rota";
import { useAuthStore } from "@/stores/auth-store";
import { ArrowLeftRight, Calendar, Clock, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { getShiftTypeBadge } from "./shift-badges";

interface ShiftSwapModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shift?: StaffShift | null;
  onSuccess?: () => void;
}

export function ShiftSwapModal({
  open,
  onOpenChange,
  shift,
  onSuccess,
}: ShiftSwapModalProps) {
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [selectedShiftId, setSelectedShiftId] = useState<string>("");
  const [targetUserId, setTargetUserId] = useState<string>("");
  const [reason, setReason] = useState<string>("");

  const { data: myShifts = [] } = useMyShiftsQuery();
  const eligibleShifts = myShifts.filter(
    (s) => s.status === "SCHEDULED" || s.status === "CONFIRMED",
  );

  const activeShift =
    shift || eligibleShifts.find((s) => s.id === selectedShiftId) || null;

  useEffect(() => {
    if (shift) {
      setSelectedShiftId(shift.id);
    } else if (eligibleShifts.length > 0 && !selectedShiftId) {
      setSelectedShiftId(eligibleShifts[0].id);
    }
  }, [shift, eligibleShifts]);

  const { data: staffList = [] } = useActiveRotaStaffQuery(
    activeShift?.departmentId || undefined,
  );

  const swapMutation = useRequestShiftSwapMutation();

  // Filter out current user from candidate swap targets
  const eligibleColleagues = staffList.filter(
    (s) => s.userId !== currentUserId && s.userId !== activeShift?.userId,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;

    try {
      await swapMutation.mutateAsync({
        shiftId: activeShift.id,
        targetUserId: targetUserId || "",
        reason: reason.trim() || undefined,
      });

      setTargetUserId("");
      setReason("");
      onOpenChange(false);
      onSuccess?.();
    } catch {
      // Toast handled in mutation hook
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <ArrowLeftRight className="h-5 w-5 text-primary" />
              <span>Request Shift Swap</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Propose a shift exchange with a qualified department colleague.
              Once your colleague accepts, it will be forwarded to your
              supervisor for final approval.
            </DialogDescription>
          </DialogHeader>

          {!shift && (
            <div className="space-y-1.5">
              <Label htmlFor="select-my-shift" className="text-xs font-semibold">
                Select Your Shift to Swap
              </Label>
              {eligibleShifts.length === 0 ? (
                <div className="p-3 rounded-lg border border-dashed text-xs text-muted-foreground text-center">
                  You have no scheduled shifts available to swap.
                </div>
              ) : (
                <select
                  id="select-my-shift"
                  value={selectedShiftId}
                  onChange={(e) => setSelectedShiftId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {eligibleShifts.map((s) => (
                    <option key={s.id} value={s.id}>
                      {new Date(s.shiftDate).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      • {s.startTime}–{s.endTime} •{" "}
                      {s.shiftTemplateName || s.shiftType}{" "}
                      ({s.departmentName || s.locationName || "Facility"})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {activeShift && (
            <div className="rounded-xl border bg-muted/30 p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  {new Date(activeShift.shiftDate).toLocaleDateString(undefined, {
                    weekday: "short",
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                {getShiftTypeBadge(
                  activeShift.shiftType,
                  activeShift.shiftTemplateName,
                  activeShift.shiftColor,
                )}
              </div>

              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  {activeShift.startTime} – {activeShift.endTime}
                </span>
                <span className="flex items-center gap-1 font-medium text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  {activeShift.departmentName ||
                    activeShift.locationName ||
                    activeShift.wardOrLocation ||
                    "General Facility"}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-4 pt-1">
            {/* Target Colleague Select */}
            <div className="space-y-1.5">
              <Label htmlFor="target-user" className="text-xs font-semibold">
                Exchange with Colleague
              </Label>
              <select
                id="target-user"
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">-- Open to any qualified colleague --</option>
                {eligibleColleagues.map((colleague) => {
                  const isDoctor =
                    /doctor|physician|surgeon|consultant|specialist/i.test(
                      `${colleague.role} ${colleague.jobTitle || ""} ${colleague.specialty || ""}`,
                    );
                  const fullName = `${colleague.firstName} ${colleague.lastName}`.trim();
                  const displayName =
                    isDoctor && !fullName.toLowerCase().startsWith("dr")
                      ? `Dr. ${fullName}`
                      : fullName;
                  return (
                    <option key={colleague.userId} value={colleague.userId}>
                      {displayName} ({colleague.role || "Clinical Staff"}
                      {colleague.departmentName
                        ? ` • ${colleague.departmentName}`
                        : ""}
                      )
                    </option>
                  );
                })}
              </select>
              <p className="text-[11px] text-muted-foreground">
                Select a specific peer or leave open for any available team member to accept.
              </p>
            </div>

            {/* Reason */}
            <div className="space-y-1.5">
              <Label htmlFor="swap-reason" className="text-xs font-semibold">
                Reason for Swap Request (Optional)
              </Label>
              <Textarea
                id="swap-reason"
                rows={3}
                placeholder="e.g. Schedule clash, family commitment, CME training…"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-between items-center gap-2 pt-2 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={swapMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              size="sm"
              disabled={!activeShift || swapMutation.isPending}
              className="font-semibold gap-1.5"
            >
              <ArrowLeftRight className="h-4 w-4" />
              {swapMutation.isPending ? "Sending request…" : "Send Swap Request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
