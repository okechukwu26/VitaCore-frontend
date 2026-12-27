"use client";

import { useState } from "react";
import { Lock, Plus, Upload } from "lucide-react";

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUpdateStaffProfileMutation } from "@/hooks/mutation/operations";
import { useStaffCredentials } from "@/hooks/query/staff-credential";
import type { EmploymentType } from "@/lib/api/staff";
import { useAuthStore } from "@/stores/auth-store";
import { AssignmentsPanel } from "./assignmentsPanel";
import { CredentialList, CredentialUploadForm } from "./credentialsPanel";
import { LocationDepartmentSelect } from "./locationDepartmentSelect";
import {
  EMPLOYMENT_TYPES,
  formatDate,
  NONE,
  staffDepartment,
  staffFullName,
  staffLocation,
  type StaffProfile,
} from "./types";

type EditTab = "profile" | "assignments" | "credentials";

const EDIT_FORM_ID = "edit-staff-form";

const triggerClass =
  "gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground " +
  "data-[state=active]:bg-primary/10 data-[state=active]:text-primary " +
  "data-[state=active]:shadow-none";

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

function ProfileTab({
  staff,
  canEdit,
  updateMutation,
  onClose,
  refetch,
}: {
  staff: StaffProfile;
  canEdit: boolean;
  updateMutation: ReturnType<typeof useUpdateStaffProfileMutation>;
  onClose: () => void;
  refetch: () => void;
}) {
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
    if (!canEdit) return;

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

  if (!canEdit) {
    const location = staffLocation(staff);
    const department = staffDepartment(staff);
    const employmentLabel =
      EMPLOYMENT_TYPES.find((t) => t.value === staff.employmentType)?.label ??
      "—";

    return (
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <span>
            Read-only view. Editing staff profile fields requires the{" "}
            <code className="font-mono text-foreground">
              staff-profile:update
            </code>{" "}
            permission.
          </span>
        </div>

        <dl className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-card p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Primary location</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {location?.name ?? "Unassigned"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Department</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {department?.name ?? "Unassigned"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Job title</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {staff.jobTitle ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Specialty</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {staff.specialty ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">License / Reg #</dt>
            <dd className="mt-0.5 font-mono font-medium text-foreground">
              {staff.licenseNumber ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Employment type</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {employmentLabel}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Hire date</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {formatDate(staff.hireDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Status</dt>
            <dd className="mt-1">
              <Badge
                className={
                  staff.isActive
                    ? "border-success bg-success-subtle text-success"
                    : "border-warning bg-warning-subtle text-warning"
                }
              >
                {staff.isActive ? "Active" : "Inactive"}
              </Badge>
            </dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <form id={EDIT_FORM_ID} onSubmit={handleSubmit} className="space-y-4">
      <LocationDepartmentSelect
        locationId={form.locationId}
        departmentId={form.departmentId}
        onChange={(v) => setForm((prev) => ({ ...prev, ...v }))}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
    </form>
  );
}

function CredentialsTab({
  staff,
  canUpload,
  canApprove,
}: {
  staff: StaffProfile;
  canUpload: boolean;
  canApprove: boolean;
}) {
  const { data, isLoading, refetch } = useStaffCredentials(staff.id);
  const credentials = data?.data ?? [];
  const member = useAuthStore((s) => s.member);
  const isOwner = useAuthStore((s) => s.isOwner());
  const isOwnProfile = member?.id === staff.membership.id;

  const [showUpload, setShowUpload] = useState(false);

  return (
    <div className="space-y-4">
      <CredentialList
        credentials={credentials}
        isLoading={isLoading}
        canApprove={canApprove}
        canDelete={canUpload || isOwnProfile}
        currentMembershipId={member?.id}
        isOwner={isOwner}
        onChanged={() => refetch()}
      />

      {(canUpload || isOwnProfile) &&
        (!showUpload ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setShowUpload(true)}
          >
            {credentials.length > 0 ? (
              <Plus className="h-3.5 w-3.5" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            Upload credential
          </Button>
        ) : (
          <CredentialUploadForm
            staffProfileId={staff.id}
            onSuccess={() => {
              setShowUpload(false);
              refetch();
            }}
            onCancel={() => setShowUpload(false)}
          />
        ))}
    </div>
  );
}

// Mount with key={staff.id} so state re-initialises per staff member.
export function EditStaffDialog({
  staff,
  initialTab = "profile",
  onClose,
  refetch,
}: {
  staff: StaffProfile;
  initialTab?: EditTab;
  onClose: () => void;
  refetch: () => void;
}) {
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const hasAnyPermission = useAuthStore((s) => s.hasAnyPermission);
  const member = useAuthStore((s) => s.member);

  const updateMutation = useUpdateStaffProfileMutation(staff.id);

  const isOwnProfile = member?.id === staff.membership.id;
  const canEditProfile = hasPermission("staff-profile:update");

  const canViewAssignments = hasAnyPermission([
    "staff-assignment:read",
    "staff-assignment:create",
    "staff-assignment:update",
    "staff-profile:update",
  ]);
  const canCreateAssignment = hasPermission("staff-assignment:create");
  const canUpdateAssignment = hasPermission("staff-assignment:update");

  const canViewCredentials =
    isOwnProfile ||
    hasAnyPermission([
      "staff-credential:read",
      "staff-credential:upload",
      "staff-credential:approve",
      "staff-profile:update",
    ]);
  const canUploadCredential = hasPermission("staff-credential:upload");
  const canApproveCredential = hasPermission("staff-credential:approve");

  const resolvedDefaultTab: EditTab =
    initialTab === "assignments" && canViewAssignments
      ? "assignments"
      : initialTab === "credentials" && canViewCredentials
        ? "credentials"
        : canEditProfile
          ? "profile"
          : canViewAssignments
            ? "assignments"
            : canViewCredentials
              ? "credentials"
              : "profile";

  const [activeTab, setActiveTab] = useState<EditTab>(resolvedDefaultTab);

  // Save/Cancel only make sense on the editable profile form.
  const showSave = canEditProfile && activeTab === "profile";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90vh] w-full flex-col gap-0 overflow-hidden p-0 shadow-lg sm:max-w-2xl">
        <DialogHeader className="px-6 pb-4 pt-6 pr-12">
          <DialogTitle>
            {canEditProfile ? "Manage staff profile" : "Staff record"}
          </DialogTitle>
          <DialogDescription>
            {canEditProfile
              ? `Update profile details, location assignments, and credentials for ${staffFullName(staff)}.`
              : `Viewing record for ${staffFullName(staff)}. Name and email are managed on the user account.`}
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as EditTab)}
          orientation="horizontal"
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* Tab bar: own block at the top */}
          <div className="overflow-x-auto border-b border-border px-6 pb-3">
            <TabsList className="flex h-auto w-max min-w-full justify-start gap-1 bg-transparent p-0">
              <TabsTrigger value="profile" className={triggerClass}>
                Profile
              </TabsTrigger>
              {canViewAssignments && (
                <TabsTrigger value="assignments" className={triggerClass}>
                  Location assignments
                </TabsTrigger>
              )}
              {canViewCredentials && (
                <TabsTrigger value="credentials" className={triggerClass}>
                  Credentials
                </TabsTrigger>
              )}
            </TabsList>
          </div>

          {/* Only this area scrolls */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            <TabsContent value="profile" className="mt-0">
              <ProfileTab
                staff={staff}
                canEdit={canEditProfile}
                updateMutation={updateMutation}
                onClose={onClose}
                refetch={refetch}
              />
            </TabsContent>

            {canViewAssignments && (
              <TabsContent value="assignments" className="mt-0">
                <AssignmentsPanel
                  staffProfileId={staff.id}
                  canCreate={canCreateAssignment}
                  canUpdate={canUpdateAssignment}
                />
              </TabsContent>
            )}

            {canViewCredentials && (
              <TabsContent value="credentials" className="mt-0">
                <CredentialsTab
                  staff={staff}
                  canUpload={canUploadCredential}
                  canApprove={canApproveCredential}
                />
              </TabsContent>
            )}
          </div>
        </Tabs>

        <DialogFooter className="border-t border-border px-6 py-4">
          {showSave ? (
            <>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                form={EDIT_FORM_ID}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? "Updating..." : "Save changes"}
              </Button>
            </>
          ) : (
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}