// components/rota/timesheet/CreateManualEntryDialog.tsx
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
import { useCreateManualTimesheetEntryMutation } from "@/hooks/mutation/timesheet";
import { useActiveRotaStaffQuery } from "@/hooks/query/rota";
import { FilePlus, User, Clock, AlertCircle } from "lucide-react";

interface CreateManualEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  containerId?: string;
  onSuccess?: () => void;
}

export function CreateManualEntryDialog({
  open,
  onOpenChange,
  containerId,
  onSuccess,
}: CreateManualEntryDialogProps) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    membershipId: "",
    entryDate: todayStr,
    startTime: "08:00",
    endTime: "16:00",
    breakMinutes: "30",
    overtimeMinutes: "0",
    notes: "",
  });

  const { data: staffList = [], isLoading: isLoadingStaff } =
    useActiveRotaStaffQuery();
  const createMutation = useCreateManualTimesheetEntryMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.membershipId || !form.notes.trim()) return;

    const startsAt = new Date(
      `${form.entryDate}T${form.startTime}:00`,
    ).toISOString();
    const endsAt = new Date(
      `${form.entryDate}T${form.endTime}:00`,
    ).toISOString();

    const startMs = new Date(startsAt).getTime();
    const endMs = new Date(endsAt).getTime();
    const grossMinutes = Math.max(0, Math.round((endMs - startMs) / 60000));
    const breakMins = Number(form.breakMinutes) || 0;
    const workedMinutes = Math.max(0, grossMinutes - breakMins);

    await createMutation.mutateAsync({
      membershipId: form.membershipId,
      entryDate: form.entryDate,
      startsAt,
      endsAt,
      workedMinutes,
      breakMinutes: breakMins,
      overtimeMinutes: Number(form.overtimeMinutes) || 0,
      notes: form.notes.trim(),
    });

    onOpenChange(false);
    onSuccess?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <div className="flex items-center gap-2 text-primary">
              <FilePlus className="h-5 w-5" />
              <DialogTitle className="text-lg font-bold">
                Log Manual Timesheet Entry
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Record off-system clinical hours or adjustments. Manual entries
              are routed into the active period container for supervisor
              verification.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3.5 py-1 text-xs">
            {/* Staff member */}
            <div className="space-y-1">
              <Label htmlFor="entry-staff" className="text-xs font-semibold">
                Staff Member <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.membershipId}
                onValueChange={(val) =>
                  setForm({ ...form, membershipId: val })
                }
              >
                <SelectTrigger id="entry-staff" className="text-xs">
                  <SelectValue
                    placeholder={
                      isLoadingStaff
                        ? "Loading staff..."
                        : "Select staff member..."
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {staffList.map((member) => {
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
                      <SelectItem
                        key={member.membershipId}
                        value={member.membershipId}
                        className="text-xs"
                      >
                        <div className="flex items-center gap-2">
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
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Date */}
            <div className="space-y-1">
              <Label htmlFor="entry-date" className="text-xs font-semibold">
                Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="entry-date"
                type="date"
                value={form.entryDate}
                onChange={(e) =>
                  setForm({ ...form, entryDate: e.target.value })
                }
                required
                className="text-xs"
              />
            </div>

            {/* Start and End Times */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="start-time" className="text-xs font-semibold">
                  Start Time
                </Label>
                <Input
                  id="start-time"
                  type="time"
                  value={form.startTime}
                  onChange={(e) =>
                    setForm({ ...form, startTime: e.target.value })
                  }
                  required
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="end-time" className="text-xs font-semibold">
                  End Time
                </Label>
                <Input
                  id="end-time"
                  type="time"
                  value={form.endTime}
                  onChange={(e) =>
                    setForm({ ...form, endTime: e.target.value })
                  }
                  required
                  className="text-xs"
                />
              </div>
            </div>

            {/* Breaks and Overtime */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="break-mins" className="text-xs font-semibold">
                  Break (Minutes)
                </Label>
                <Input
                  id="break-mins"
                  type="number"
                  min="0"
                  step="5"
                  value={form.breakMinutes}
                  onChange={(e) =>
                    setForm({ ...form, breakMinutes: e.target.value })
                  }
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="overtime-mins" className="text-xs font-semibold">
                  Overtime (Minutes)
                </Label>
                <Input
                  id="overtime-mins"
                  type="number"
                  min="0"
                  step="15"
                  value={form.overtimeMinutes}
                  onChange={(e) =>
                    setForm({ ...form, overtimeMinutes: e.target.value })
                  }
                  className="text-xs"
                />
              </div>
            </div>

            {/* Justification Notes */}
            <div className="space-y-1">
              <Label htmlFor="entry-notes" className="text-xs font-semibold">
                Reason / Justification <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="entry-notes"
                required
                rows={2}
                placeholder="e.g. Coverage for emergency department escalation; missed biometrics..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="text-xs resize-none"
              />
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-muted/60 p-2.5 text-[11px] text-muted-foreground border">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
              <p>
                Manual entries require review and approval from a supervisor before
                they are aggregated into final payroll totals.
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={
                createMutation.isPending ||
                !form.membershipId ||
                !form.notes.trim()
              }
              className="gap-1.5 text-xs font-semibold"
            >
              <FilePlus className="h-3.5 w-3.5" />
              {createMutation.isPending ? "Submitting..." : "Submit Entry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
