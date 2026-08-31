import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Department } from "@/interface/department";
import { useGetAllLocations } from "@/hooks/query/location";
import { Switch } from "@/components/ui/switch";
import {
  useCreateDepartment,
  useUpdateDepartment,
} from "@/hooks/mutation/department";
// import {
//   useCreateDepartmentMutation,
//   useUpdateDepartmentMutation,
// } from "@/hooks/useDepartments";
// import { useLocationsQuery } from "@/hooks/useLocations";
// import type { Department } from "@/types/department";

interface DepartmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pass a Department to edit it; omit/null to create a new one. */
  department?: Department | null;
  refetch: () => void;
}

interface FormState {
  name: string;
  description: string;
  locationId: string; // "" means tenant-wide / no location
  isActive: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  locationId: "",
  isActive: true,
};

export function DepartmentFormDialog({
  open,
  onOpenChange,
  department,
  refetch,
}: DepartmentFormDialogProps) {
  const isEdit = Boolean(department);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);

  const { data: locations, isLoading: locationsLoading } = useGetAllLocations();
  const createMutation = useCreateDepartment({
    onSuccess: () => {
      refetch();

      onOpenChange(false);
    },
  });
  const updateMutation = useUpdateDepartment({
    onSuccess: () => onOpenChange(false),
  });
  const isSubmitting = createMutation.isPending;

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(
      department
        ? {
            name: department.name,
            description: department.description ?? "",
            locationId: department.locationId ?? "",
            isActive: department.isActive,
          }
        : EMPTY_FORM,
    );
  }, [open, department]);

  const handleSubmit = () => {
    if (!form.name.trim()) {
      setError("Department name is required.");
      return;
    }
    if (!form.locationId) {
      setError("location is required");
    }
    setError(null);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      locationId: form.locationId || null,
      isActive: form.isActive,
    };

    if (isEdit && department) {
      updateMutation.mutate({ id: department.id, input: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Department" : "Add Department"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update this department's details."
              : "Create a new clinical or administrative department."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="dept-name">Name</Label>
            <Input
              id="dept-name"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Emergency & Triage"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-location">Location</Label>
            <Select
              value={form.locationId || "none"}
              onValueChange={(value) =>
                setForm((prev) => ({
                  ...prev,
                  locationId: value === "none" ? "" : value,
                }))
              }
              disabled={locationsLoading}
            >
              <SelectTrigger id="dept-location">
                <SelectValue placeholder="Select a location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">
                  No specific location (tenant-wide)
                </SelectItem>
                {locations?.map((loc) => (
                  <SelectItem key={loc.id} value={loc.id}>
                    {loc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between rounded-lg border px-4 py-3">
            <div className="space-y-0.5">
              <Label htmlFor="isActive" className="text-sm font-normal">
                IsActive
              </Label>
              <p className="text-xs text-muted-foreground">
                Turn off if this department isn't active yet or is temporarily
                closed.
              </p>
            </div>
            <Switch
              id="isActive"
              checked={form.isActive}
              onCheckedChange={(checked) =>
                setForm((prev) => ({ ...prev, isActive: checked }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dept-description">Description</Label>
            <Textarea
              id="dept-description"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Short description of this department's function"
              rows={3}
            />
          </div>
          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            // disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting || !form.locationId}
          >
            {isSubmitting
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Create Department"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
