// components/rota/ScheduleShiftModal.tsx
"use client";

import { Badge } from "@/components/ui/badge";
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
import { useGetDepartmentByLocationId } from "@/hooks";
import type {
  ActiveStaff,
  CreateShiftPayload,
  ShiftTemplate,
} from "@/lib/api/rota";
import {
  AlertTriangle,
  Building2,
  Clock,
  MapPin,
  Plus,
  Sparkles,
} from "lucide-react";
import { getShiftTypeBadge } from "./shift-badges";

interface ScheduleShiftModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shiftTemplates: ShiftTemplate[];
  activeStaffList: ActiveStaff[];
  locations: { id: string; name: string }[];
  departments: { id: string; name: string }[];
  shiftForm: CreateShiftPayload;
  setShiftForm: React.Dispatch<React.SetStateAction<CreateShiftPayload>>;
  selectedTemplate: ShiftTemplate | null;
  calculatedDatetime: {
    startsAt: Date;
    endsAt: Date;
    isOvernight: boolean;
    durationFormatted: string;
  } | null;
  potentialOverlapWarning: string | null;
  onSeedPresets: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}

export function ScheduleShiftModal({
  open,
  onOpenChange,
  shiftTemplates,
  activeStaffList,
  locations,
  shiftForm,
  setShiftForm,
  selectedTemplate,
  calculatedDatetime,
  potentialOverlapWarning,
  onSeedPresets,
  onSubmit,
  isSubmitting,
}: ScheduleShiftModalProps) {
  const { data: locationDepartments = [] } = useGetDepartmentByLocationId(
    shiftForm.locationId || "",
  );

  const isFormValid = Boolean(
    shiftForm.shiftTemplateId &&
    shiftForm.userId &&
    shiftForm.shiftDate &&
    shiftForm.locationId &&
    shiftForm.departmentId,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            <span>Assign Staff to Duty Rota</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Select a shift definition, staff member, mandatory location and
            department, and date to assign duty.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          {/* Shift Definition */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold">
                Shift Definition (Governs Shift Hours){" "}
                <span className="text-destructive">*</span>
              </Label>
              {shiftTemplates.length === 0 && (
                <button
                  type="button"
                  onClick={onSeedPresets}
                  className="text-xs text-primary hover:underline flex items-center gap-1 font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Seed Standard Shifts</span>
                </button>
              )}
            </div>

            {shiftTemplates.length === 0 ? (
              <div className="p-3.5 bg-warning-subtle border border-warning rounded-lg text-xs text-warning dark:text-warning flex items-center justify-between">
                <span>
                  No shift definitions found. Seed standard shifts to proceed.
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onSeedPresets}
                  className="h-7 text-xs font-bold"
                >
                  Seed Shifts
                </Button>
              </div>
            ) : (
              <Select
                value={
                  shiftForm.shiftTemplateId || (shiftTemplates[0]?.id ?? "")
                }
                onValueChange={(val) => {
                  const tmpl = shiftTemplates.find((t) => t.id === val);
                  if (tmpl) {
                    setShiftForm((prev) => ({
                      ...prev,
                      shiftTemplateId: tmpl.id,
                      shiftType: tmpl.shiftType,
                      startTime: tmpl.startTime,
                      endTime: tmpl.endTime,
                      locationId: tmpl.locationId || prev.locationId,
                      departmentId: tmpl.departmentId || prev.departmentId,
                    }));
                  }
                }}
              >
                <SelectTrigger className="bg-muted/30">
                  <SelectValue placeholder="Select shift definition..." />
                </SelectTrigger>
                <SelectContent>
                  {shiftTemplates.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name} ({t.startTime} – {t.endTime}) • {t.shiftType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Clinical Staff Member */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">
              Clinical Staff Member <span className="text-destructive">*</span>
            </Label>
            <Select
              value={shiftForm.userId}
              onValueChange={(val) => {
                const staff = activeStaffList.find((s) => s.userId === val);
                setShiftForm((prev) => ({
                  ...prev,
                  userId: val,
                  membershipId: staff?.membershipId || prev.membershipId,
                  staffProfileId: staff?.staffProfileId || prev.staffProfileId,
                  role: staff?.role || prev.role,
                  locationId: staff?.locationId || prev.locationId,
                  departmentId: staff?.departmentId || prev.departmentId,
                  wardOrLocation: staff?.departmentName || prev.wardOrLocation,
                }));
              }}
            >
              <SelectTrigger className="bg-muted/30">
                <SelectValue placeholder="Select staff member..." />
              </SelectTrigger>
              <SelectContent>
                {activeStaffList.map((s) => {
                  const isDoctor =
                    /doctor|physician|surgeon|consultant|specialist/i.test(
                      `${s.role} ${s.jobTitle || ""} ${s.specialty || ""}`,
                    );
                  const fullName = `${s.firstName} ${s.lastName}`.trim();
                  const displayName =
                    isDoctor && !fullName.toLowerCase().startsWith("dr")
                      ? `Dr. ${fullName}`
                      : fullName;
                  return (
                    <SelectItem key={s.userId} value={s.userId}>
                      {displayName} ({s.role}
                      {s.departmentName ? ` • ${s.departmentName}` : ""})
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Location & Department (MANDATORY) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                <span>Facility Location</span>
                <span className="text-destructive">*</span>
              </Label>
              <Select
                value={shiftForm.locationId || ""}
                onValueChange={(val) =>
                  setShiftForm((prev) => ({
                    ...prev,
                    locationId: val,
                    departmentId: undefined, // Reset department when location changes
                  }))
                }
              >
                <SelectTrigger
                  className={`bg-muted/30 ${!shiftForm.locationId ? "border-warning" : ""
                    }`}
                >
                  <SelectValue placeholder="Select required location..." />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-primary" />
                <span>Department</span>
                <span className="text-destructive">*</span>
              </Label>
              <Select
                value={shiftForm.departmentId || ""}
                disabled={!shiftForm.locationId}
                onValueChange={(val) =>
                  setShiftForm((prev) => ({
                    ...prev,
                    departmentId: val,
                  }))
                }
              >
                <SelectTrigger
                  className={`bg-muted/30 ${!shiftForm.departmentId ? "border-warning" : ""
                    }`}
                >
                  <SelectValue
                    placeholder={
                      !shiftForm.locationId
                        ? "Select location first..."
                        : "Select required department..."
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {locationDepartments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Duty Date */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">
              Duty Date (Date Specific) <span className="text-destructive">*</span>
            </Label>
            <Input
              type="date"
              value={shiftForm.shiftDate}
              onChange={(e) =>
                setShiftForm((prev) => ({ ...prev, shiftDate: e.target.value }))
              }
              required
              className="bg-muted/30"
            />
          </div>

          {calculatedDatetime && (
            <div className="p-3.5 rounded-lg bg-info-subtle border border-info space-y-1.5">
              <div className="text-xs font-semibold text-info dark:text-info flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Combined Datetime Window:</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {selectedTemplate &&
                    getShiftTypeBadge(
                      selectedTemplate.shiftType,
                      selectedTemplate.name,
                      selectedTemplate.color,
                    )}
                  {calculatedDatetime.isOvernight && (
                    <Badge className="bg-info-subtle text-white text-xs px-1.5 py-0">
                      Overnight (+1 day)
                    </Badge>
                  )}
                </div>
              </div>
              <div className="text-xs text-foreground font-medium flex items-center justify-between">
                <span>
                  {calculatedDatetime.startsAt.toUTCString().slice(0, 22)} →{" "}
                  {calculatedDatetime.endsAt.toUTCString().slice(0, 22)}
                </span>
                <span className="font-bold text-primary">
                  {calculatedDatetime.durationFormatted}
                </span>
              </div>
            </div>
          )}

          {potentialOverlapWarning && (
            <div className="p-3.5 rounded-lg bg-destructive-subtle border border-destructive flex items-start gap-2 text-destructive dark:text-destructive text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{potentialOverlapWarning}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Ward / Station / Unit
              </Label>
              <Input
                value={shiftForm.wardOrLocation || ""}
                onChange={(e) =>
                  setShiftForm((prev) => ({
                    ...prev,
                    wardOrLocation: e.target.value,
                  }))
                }
                placeholder="e.g. ICU Ward 3, ER Triage"
                className="bg-muted/30"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Handover / Notes</Label>
              <Input
                value={shiftForm.notes || ""}
                onChange={(e) =>
                  setShiftForm((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Optional duty instructions..."
                className="bg-muted/30"
              />
            </div>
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
              disabled={
                isSubmitting || !isFormValid || !!potentialOverlapWarning
              }
              className="font-semibold"
            >
              {isSubmitting ? "Assigning Shift..." : "Save Duty Shift"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
