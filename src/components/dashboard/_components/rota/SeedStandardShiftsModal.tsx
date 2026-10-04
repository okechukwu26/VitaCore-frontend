// components/rota/SeedStandardShiftsModal.tsx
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetDepartmentByLocationId } from "@/hooks";
import { useSeedStandardShiftTemplatesMutation } from "@/hooks/mutation/rota";
import type { ShiftTemplate } from "@/lib/api/rota";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";

interface SeedStandardShiftsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locations: { id: string; name: string }[];
  existingTemplates: ShiftTemplate[];
}

export function SeedStandardShiftsModal({
  open,
  onOpenChange,
  locations,
  existingTemplates,
}: SeedStandardShiftsModalProps) {
  const [locationId, setLocationId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");

  const { data: departments = [] } = useGetDepartmentByLocationId(locationId);
  const seedMutation = useSeedStandardShiftTemplatesMutation();

  // Check if standard shifts for this location & department already exist
  const isAlreadySeeded = useMemo(() => {
    if (!locationId || !departmentId) return false;
    return existingTemplates.some(
      (tmpl) =>
        tmpl.locationId === locationId && tmpl.departmentId === departmentId,
    );
  }, [locationId, departmentId, existingTemplates]);

  async function handleSeed(e: React.FormEvent) {
    e.preventDefault();
    if (!locationId || !departmentId || isAlreadySeeded) return;

    await seedMutation.mutateAsync({ locationId, departmentId });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Sparkles className="h-5 w-5 text-amber-500" />
            <span>Seed Standard Clinical Shifts</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Standard clinical shift templates (Morning 07:00-15:00, Afternoon
            14:30-22:30, Night 22:00-08:00, On-Call) require a specific Location
            and Department. Duplicate seeding for the same location and
            department is prevented.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSeed} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              <span>Facility Location</span>
              <span className="text-red-500">*</span>
            </Label>
            <Select
              value={locationId}
              onValueChange={(val) => {
                setLocationId(val);
                setDepartmentId("");
              }}
            >
              <SelectTrigger className="bg-muted/30">
                <SelectValue placeholder="Select facility location..." />
              </SelectTrigger>
              <SelectContent>
                {locations.map((loc) => (
                  <SelectItem key={loc.id} value={loc.id}>
                    {loc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5 text-primary" />
              <span>Department</span>
              <span className="text-red-500">*</span>
            </Label>
            <Select
              value={departmentId}
              disabled={!locationId}
              onValueChange={(val) => setDepartmentId(val)}
            >
              <SelectTrigger className="bg-muted/30">
                <SelectValue
                  placeholder={
                    !locationId
                      ? "Select location first..."
                      : "Select department..."
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isAlreadySeeded && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-700 dark:text-rose-400 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Already Seeded</p>
                <p className="mt-0.5">
                  Standard shift templates have already been created for this
                  Location and Department. Seeding again is disallowed.
                </p>
              </div>
            </div>
          )}

          {!isAlreadySeeded && locationId && departmentId && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
              <div>
                <p className="font-semibold">Ready to Seed</p>
                <p className="mt-0.5">
                  4 standard shift templates (Morning, Afternoon, Night,
                  On-Call) will be initialized for this unit.
                </p>
              </div>
            </div>
          )}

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
                !locationId ||
                !departmentId ||
                isAlreadySeeded ||
                seedMutation.isPending
              }
              className="gap-1.5 font-semibold"
            >
              <Sparkles className="h-4 w-4" />
              {seedMutation.isPending ? "Seeding Shifts…" : "Seed Standard Shifts"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
