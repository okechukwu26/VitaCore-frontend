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
import { useUpdateStaffProfileMutation } from "@/hooks/mutation/operations";
import type { EmploymentType } from "@/lib/api/staff";
import { LocationDepartmentSelect } from "./locationDepartmentSelect";
import {
  EMPLOYMENT_TYPES,
  NONE,
  staffDepartment,
  staffFullName,
  staffLocation,
  type StaffProfile,
} from "./types";

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

// Mount with key={staff.id} so the form state re-initialises per staff member.
export function EditStaffDialog({
  staff,
  onClose,
  refetch,
}: {
  staff: StaffProfile;
  onClose: () => void;
  refetch: () => void;
}) {
  const updateMutation = useUpdateStaffProfileMutation(staff.id);

  const [form, setForm] = useState({
    jobTitle: staff.jobTitle ?? "",
    specialty: staff.specialty ?? "",
    licenseNumber: staff.licenseNumber ?? "",
    employmentType: staff.employmentType ?? NONE,
    hireDate: staff.hireDate?.slice(0, 10) ?? "",
    locationId: staffLocation(staff)?.id ?? NONE,
    departmentId: staffDepartment(staff)?.id ?? NONE,
    isActive: staff.isActive,
  });

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate(
      {
        jobTitle: orNull(form.jobTitle),
        specialty: orNull(form.specialty),
        licenseNumber: orNull(form.licenseNumber),
        employmentType:
          form.employmentType === NONE
            ? null
            : (form.employmentType as EmploymentType),
        hireDate: form.hireDate || null,
        locationId: form.locationId === NONE ? null : form.locationId,
        departmentId: form.departmentId === NONE ? null : form.departmentId,
        isActive: form.isActive,
      },
      {
        onSuccess: () => {
          onClose();
          refetch();
        },
      },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Staff Profile</DialogTitle>
          <DialogDescription>
            Update placement, job details or status for {staffFullName(staff)}.
            Name and email are managed on the user account.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <LocationDepartmentSelect
            locationId={form.locationId}
            departmentId={form.departmentId}
            onChange={(v) => setForm((prev) => ({ ...prev, ...v }))}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="editJobTitle">Job title</Label>
              <Input
                id="editJobTitle"
                value={form.jobTitle}
                onChange={(e) => set("jobTitle", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="editSpecialty">Specialty</Label>
              <Input
                id="editSpecialty"
                value={form.specialty}
                onChange={(e) => set("specialty", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="editLicense">License / Reg #</Label>
              <Input
                id="editLicense"
                value={form.licenseNumber}
                onChange={(e) => set("licenseNumber", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Employment type</Label>
              <Select
                value={form.employmentType}
                onValueChange={(v) =>
                  set("employmentType", v as typeof form.employmentType)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Not set</SelectItem>
                  {EMPLOYMENT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="editHireDate">Hire date</Label>
              <Input
                id="editHireDate"
                type="date"
                value={form.hireDate}
                onChange={(e) => set("hireDate", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.isActive ? "active" : "inactive"}
                onValueChange={(v) => set("isActive", v === "active")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Updating..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
