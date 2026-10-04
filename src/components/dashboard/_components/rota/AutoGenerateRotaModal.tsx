// components/rota/AutoGenerateRotaModal.tsx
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles } from "lucide-react";

export interface AutoGenFormState {
  periodPreset: "1_DAY" | "7_DAYS" | "14_DAYS" | "30_DAYS" | "CUSTOM";
  startDate: string;
  endDate: string;
  departmentId: string;
  wardOrLocation: string;
  slotsMorning: number;
  slotsAfternoon: number;
  slotsNight: number;
  slotsOnCall: number;
  notifyStaff: boolean;
}

interface AutoGenerateRotaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  autoGenForm: AutoGenFormState;
  setAutoGenForm: React.Dispatch<React.SetStateAction<AutoGenFormState>>;
  departments: { id: string; name: string }[];
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}

const PERIOD_PRESETS = [
  { label: "1 Day", val: "1_DAY", days: 0 },
  { label: "7 Days (1W)", val: "7_DAYS", days: 6 },
  { label: "14 Days (2W)", val: "14_DAYS", days: 13 },
  { label: "30 Days (1M)", val: "30_DAYS", days: 29 },
] as const;

export function AutoGenerateRotaModal({
  open,
  onOpenChange,
  autoGenForm,
  setAutoGenForm,
  departments,
  onSubmit,
  isSubmitting,
}: AutoGenerateRotaModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span>Smart Automated Rota Generation</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Automatically schedule staff across shift definitions with workload
            balancing, rest period fatigue protection, and collision checks.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Schedule Period</Label>
            <div className="grid grid-cols-4 gap-2">
              {PERIOD_PRESETS.map((preset) => (
                <Button
                  key={preset.val}
                  type="button"
                  size="sm"
                  variant={
                    autoGenForm.periodPreset === preset.val
                      ? "default"
                      : "outline"
                  }
                  onClick={() => {
                    const s = new Date();
                    const e = new Date();
                    e.setDate(s.getDate() + preset.days);
                    setAutoGenForm((prev) => ({
                      ...prev,
                      periodPreset: preset.val,
                      startDate: s.toISOString().slice(0, 10),
                      endDate: e.toISOString().slice(0, 10),
                    }));
                  }}
                  className="text-xs font-medium"
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Start Date</Label>
              <Input
                type="date"
                value={autoGenForm.startDate}
                onChange={(e) =>
                  setAutoGenForm((prev) => ({
                    ...prev,
                    periodPreset: "CUSTOM",
                    startDate: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">End Date</Label>
              <Input
                type="date"
                value={autoGenForm.endDate}
                onChange={(e) =>
                  setAutoGenForm((prev) => ({
                    ...prev,
                    periodPreset: "CUSTOM",
                    endDate: e.target.value,
                  }))
                }
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold">
              Daily Staff Quota per Shift
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  {
                    key: "slotsMorning",
                    label: "Morning",
                    color: "text-blue-600",
                  },
                  {
                    key: "slotsAfternoon",
                    label: "Afternoon",
                    color: "text-amber-600",
                  },
                  {
                    key: "slotsNight",
                    label: "Night",
                    color: "text-purple-600",
                  },
                  {
                    key: "slotsOnCall",
                    label: "On-Call",
                    color: "text-emerald-600",
                  },
                ] as const
              ).map((slot) => (
                <div
                  key={slot.key}
                  className="p-3 bg-muted/40 rounded-xl border space-y-1 text-center"
                >
                  <div className={`text-xs font-bold ${slot.color}`}>
                    {slot.label}
                  </div>
                  <Input
                    type="number"
                    min={0}
                    max={20}
                    value={autoGenForm[slot.key]}
                    onChange={(e) =>
                      setAutoGenForm((prev) => ({
                        ...prev,
                        [slot.key]: parseInt(e.target.value || "0", 10),
                      }))
                    }
                    className="text-center h-8 font-bold"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Department Filter</Label>
            <Select
              value={autoGenForm.departmentId}
              onValueChange={(val) =>
                setAutoGenForm((prev) => ({ ...prev, departmentId: val }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  All Departments (Hospital-wide)
                </SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl border">
            <input
              type="checkbox"
              id="notifyStaffCheckbox"
              checked={autoGenForm.notifyStaff}
              onChange={(e) =>
                setAutoGenForm((prev) => ({
                  ...prev,
                  notifyStaff: e.target.checked,
                }))
              }
              className="rounded w-4 h-4 text-primary"
            />
            <label
              htmlFor="notifyStaffCheckbox"
              className="text-xs text-foreground font-medium cursor-pointer"
            >
              Send automated email notifications with personal schedules to all
              assigned staff members.
            </label>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="font-semibold gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {isSubmitting ? "Generating Rota..." : "Generate Duty Rota"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
