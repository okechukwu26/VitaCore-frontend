// components/rota/ShiftTemplateModal.tsx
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
import { useGetDepartmentByLocationId } from "@/hooks";
import type {
  CreateShiftTemplatePayload,
  ShiftTemplate,
  ShiftType,
} from "@/lib/api/rota";
import { Layers } from "lucide-react";
import { PRESET_COLORS } from "../types";

interface ShiftTemplateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingTemplate: ShiftTemplate | null;
  templateForm: CreateShiftTemplatePayload;
  setTemplateForm: React.Dispatch<
    React.SetStateAction<CreateShiftTemplatePayload>
  >;
  locations: { id: string; name: string }[];
  departments: { id: string; name: string }[];
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}

export function ShiftTemplateModal({
  open,
  onOpenChange,
  editingTemplate,
  templateForm,
  setTemplateForm,
  locations,

  onSubmit,
  isSubmitting,
}: ShiftTemplateModalProps) {
  const { data: departments = [] } = useGetDepartmentByLocationId(
    templateForm.locationId!,
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <span>
              {editingTemplate
                ? "Edit Shift Definition"
                : "Create Shift Definition"}
            </span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Define reusable, time-specific shift hours and color tags for your
            facility.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">
              Shift Name <span className="text-destructive">*</span>
            </Label>
            <Input
              value={templateForm.name}
              onChange={(e) =>
                setTemplateForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="e.g. Morning Clinical Shift, ICU Night Duty"
              required
              className="bg-muted/30"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Shift Type</Label>
              <Select
                value={templateForm.shiftType}
                onValueChange={(val) =>
                  setTemplateForm((prev) => ({
                    ...prev,
                    shiftType: val as ShiftType,
                  }))
                }
              >
                <SelectTrigger className="bg-muted/30">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MORNING">Morning Shift</SelectItem>
                  <SelectItem value="AFTERNOON">Afternoon Shift</SelectItem>
                  <SelectItem value="NIGHT">Night Shift</SelectItem>
                  <SelectItem value="ON_CALL">On-Call Duty</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Badge Color</Label>
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        setTemplateForm((prev) => ({ ...prev, color: c }))
                      }
                      className={`w-6 h-6 rounded-full transition-transform ${templateForm.color === c
                        ? "scale-125 ring-2 ring-primary ring-offset-2"
                        : "hover:scale-110"
                        }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Start Time (HH:mm) <span className="text-destructive">*</span>
              </Label>
              <Input
                type="time"
                value={templateForm.startTime}
                onChange={(e) =>
                  setTemplateForm((prev) => ({
                    ...prev,
                    startTime: e.target.value,
                  }))
                }
                required
                className="bg-muted/30"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                End Time (HH:mm) <span className="text-destructive">*</span>
              </Label>
              <Input
                type="time"
                value={templateForm.endTime}
                onChange={(e) =>
                  setTemplateForm((prev) => ({
                    ...prev,
                    endTime: e.target.value,
                  }))
                }
                required
                className="bg-muted/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Facility Location</Label>
              <Select
                value={templateForm.locationId || "NONE"}
                onValueChange={(val) =>
                  setTemplateForm((prev) => ({
                    ...prev,
                    locationId: val === "NONE" ? null : val,
                  }))
                }
              >
                <SelectTrigger className="bg-muted/30">
                  <SelectValue placeholder="Select location..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">-- All Locations --</SelectItem>
                  {locations.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Default Department
              </Label>
              <Select
                value={templateForm.departmentId || "NONE"}
                onValueChange={(val) =>
                  setTemplateForm((prev) => ({
                    ...prev,
                    departmentId: val === "NONE" ? null : val,
                  }))
                }
              >
                <SelectTrigger className="bg-muted/30">
                  <SelectValue placeholder="Select department..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">-- All Departments --</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Description</Label>
            <Input
              value={templateForm.description || ""}
              onChange={(e) =>
                setTemplateForm((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Details on handover, ward routine, etc."
              className="bg-muted/30"
            />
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
              className="font-semibold"
            >
              {editingTemplate
                ? isSubmitting
                  ? "Updating..."
                  : "Update Definition"
                : isSubmitting
                  ? "Creating..."
                  : "Save Definition"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
