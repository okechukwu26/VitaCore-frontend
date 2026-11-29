import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useUpdateStaffProfileMutation } from "@/hooks/mutation/operations";
import { useStaffAssignments } from "@/hooks/query/staff-assignment";
import {
  useCreateStaffAssignment,
  useEndStaffAssignment,
} from "@/hooks/mutation/staff-assignment";
import { useStaffCredentials } from "@/hooks/query/staff-credential";
import {
  useUploadCredential,
  useReviewCredential,
  useDeleteCredential,
} from "@/hooks/mutation/staff-credential";
import { useGetAllLocations } from "@/hooks/query/location";
import { useGetDepartmentByLocationId } from "@/hooks";
import { useAuthStore } from "@/stores/auth-store";
import { uploadImage } from "@/lib/api/upload";
import type { EmploymentType } from "@/lib/api/staff";
import type {
  CredentialType,
  CredentialStatus,
} from "@/lib/api/staff-credential";
import { CREDENTIAL_TYPE_LABELS } from "@/lib/api/staff-credential";
import { LocationDepartmentSelect } from "./locationDepartmentSelect";
import {
  EMPLOYMENT_TYPES,
  NONE,
  staffDepartment,
  staffFullName,
  staffLocation,
  type StaffProfile,
} from "./types";
import {
  MapPin,
  Building2,
  Upload,
  FileCheck,
  FileX,
  Clock,
  Trash2,
  Plus,
  CheckCircle,
  XCircle,
  Loader2,
  User,
  ShieldCheck,
  Star,
  ExternalLink,
} from "lucide-react";

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());
const fmtDate = (d: string) => new Date(d).toLocaleDateString();
const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

const CREDENTIAL_TYPES: { value: CredentialType; label: string }[] = [
  { value: "DEGREE", label: "Degree" },
  { value: "MASTERS", label: "Master's degree" },
  { value: "DOCTORATE", label: "Doctorate" },
  { value: "O_LEVEL", label: "O-Level" },
  { value: "PROFESSIONAL_CERT", label: "Professional certificate" },
  { value: "LICENSE", label: "License" },
  { value: "FELLOWSHIP", label: "Fellowship" },
  { value: "RESIDENCY_CERT", label: "Residency certificate" },
  { value: "OTHER", label: "Other" },
];

type TabKey = "profile" | "assignments" | "credentials";

const PANE = "min-h-0 flex-1 overflow-y-auto px-6 py-6 md:px-8";

// ─── Small shared pieces ────────────────────────────────────────────────
function StatusBadge({ status }: { status: CredentialStatus }) {
  const map: Record<
    CredentialStatus,
    { class: string; icon: React.ReactNode; label: string }
  > = {
    PENDING: {
      class: "border-warning bg-warning-subtle text-warning",
      icon: <Clock className="mr-1 h-3 w-3" />,
      label: "Pending review",
    },
    APPROVED: {
      class: "border-success bg-success-subtle text-success",
      icon: <CheckCircle className="mr-1 h-3 w-3" />,
      label: "Approved",
    },
    REJECTED: {
      class: "border-destructive bg-destructive/10 text-destructive",
      icon: <XCircle className="mr-1 h-3 w-3" />,
      label: "Rejected",
    },
  };
  const s = map[status];
  return (
    <Badge className={s.class}>
      {s.icon}
      {s.label}
    </Badge>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Title + description on the left, fields on the right. Uses the extra width. */
function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 border-b border-border py-6 first:pt-0 last:border-b-0 md:grid-cols-[220px_1fr] md:gap-10">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function PaneHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5 pr-14 md:px-8">
      <div className="min-w-0">
        <DialogTitle className="text-lg">{title}</DialogTitle>
        <DialogDescription className="mt-1">{description}</DialogDescription>
      </div>
      {action}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-14 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {icon}
      </div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

// ─── Profile Tab ────────────────────────────────────────────────────────
function ProfileTab({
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
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className={PANE}>
        <Section
          title="Where they work"
          description="Their main location and department."
        >
          <LocationDepartmentSelect
            locationId={form.locationId}
            departmentId={form.departmentId}
            onChange={(v) => setForm((prev) => ({ ...prev, ...v }))}
          />
        </Section>

        <Section
          title="Role"
          description="What they do and the registration that backs it."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Job title" htmlFor="editJobTitle">
              <Input
                id="editJobTitle"
                value={form.jobTitle}
                onChange={(e) => set("jobTitle", e.target.value)}
              />
            </Field>
            <Field label="Specialty" htmlFor="editSpecialty">
              <Input
                id="editSpecialty"
                value={form.specialty}
                onChange={(e) => set("specialty", e.target.value)}
              />
            </Field>
          </div>
          <Field label="License / registration number" htmlFor="editLicense">
            <Input
              id="editLicense"
              value={form.licenseNumber}
              onChange={(e) => set("licenseNumber", e.target.value)}
            />
          </Field>
        </Section>

        <Section
          title="Employment"
          description="Contract type, start date and whether they can be scheduled."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Employment type">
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
            </Field>
            <Field label="Hire date" htmlFor="editHireDate">
              <Input
                id="editHireDate"
                type="date"
                value={form.hireDate}
                onChange={(e) => set("hireDate", e.target.value)}
              />
            </Field>
          </div>
          <Field
            label="Status"
            hint="Inactive staff stay on record but can't be scheduled."
          >
            <Select
              value={form.isActive ? "active" : "inactive"}
              onValueChange={(v) => set("isActive", v === "active")}
            >
              <SelectTrigger className="sm:max-w-[calc(50%-0.5rem)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </Section>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-border bg-background px-6 py-3 md:px-8">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

// ─── Assignments Tab ────────────────────────────────────────────────────
function AssignmentsTab({
  staff,
  showAdd,
  setShowAdd,
}: {
  staff: StaffProfile;
  showAdd: boolean;
  setShowAdd: (v: boolean) => void;
}) {
  const { data, isLoading, refetch } = useStaffAssignments(staff.id);
  const assignments = data?.data ?? [];
  const createMutation = useCreateStaffAssignment();
  const endMutation = useEndStaffAssignment();

  const [newAssignment, setNewAssignment] = useState({
    locationId: NONE,
    departmentId: NONE,
    isPrimary: false,
  });

  const { data: locations = [] } = useGetAllLocations();
  const hasLocation = newAssignment.locationId !== NONE;
  const { data: departments = [] } = useGetDepartmentByLocationId(
    hasLocation ? newAssignment.locationId : "",
  );

  function handleCreate() {
    if (newAssignment.locationId === NONE) return;
    createMutation.mutate(
      {
        staffProfileId: staff.id,
        locationId: newAssignment.locationId,
        departmentId:
          newAssignment.departmentId === NONE
            ? undefined
            : newAssignment.departmentId,
        isPrimary: newAssignment.isPrimary,
      },
      {
        onSuccess: () => {
          setShowAdd(false);
          setNewAssignment({
            locationId: NONE,
            departmentId: NONE,
            isPrimary: false,
          });
          refetch();
        },
      },
    );
  }

  return (
    <div className={PANE}>
      {showAdd && (
        <div className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-5">
          <p className="text-sm font-semibold text-foreground">
            New assignment
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Location">
              <Select
                value={newAssignment.locationId}
                onValueChange={(v) =>
                  setNewAssignment((prev) => ({
                    ...prev,
                    locationId: v,
                    departmentId: NONE,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Select...</SelectItem>
                  {locations.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Department">
              <Select
                value={newAssignment.departmentId}
                disabled={!hasLocation}
                onValueChange={(v) =>
                  setNewAssignment((prev) => ({ ...prev, departmentId: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      !hasLocation ? "Select a location first" : "Select..."
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              className="rounded border-border"
              checked={newAssignment.isPrimary}
              onChange={(e) =>
                setNewAssignment((prev) => ({
                  ...prev,
                  isPrimary: e.target.checked,
                }))
              }
            />
            Make this their primary assignment
          </label>
          <div className="mt-5 flex gap-2">
            <Button
              size="sm"
              disabled={
                newAssignment.locationId === NONE || createMutation.isPending
              }
              onClick={handleCreate}
            >
              {createMutation.isPending ? "Adding..." : "Add assignment"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAdd(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading assignments...
        </div>
      ) : assignments.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-5 w-5" />}
          title="No assignments yet"
          body="Assign this person to a location and department so they show up on rotas there."
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {assignments.map((a) => (
            <div
              key={a.id}
              className={cn(
                "flex flex-col justify-between gap-4 rounded-xl border bg-card p-4",
                a.isActive ? "border-border" : "border-border opacity-60",
              )}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">
                    {a.location?.name ?? "Unknown location"}
                  </span>
                  {a.isPrimary && (
                    <Badge variant="secondary" className="gap-1 text-xs">
                      <Star className="h-3 w-3" />
                      Primary
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="h-4 w-4 shrink-0" />
                  {a.department?.name ?? "No department"}
                </div>
              </div>
              <div className="flex items-center justify-between">
                {a.isActive ? (
                  <Badge className="border-success bg-success-subtle text-success">
                    Active
                  </Badge>
                ) : (
                  <Badge variant="secondary">Ended</Badge>
                )}
                {a.isActive && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={endMutation.isPending}
                    onClick={() =>
                      endMutation.mutate(
                        { id: a.id, staffProfileId: staff.id },
                        { onSuccess: () => refetch() },
                      )
                    }
                  >
                    End assignment
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Credentials Tab ────────────────────────────────────────────────────
function CredentialsTab({
  staff,
  showUpload,
  setShowUpload,
}: {
  staff: StaffProfile;
  showUpload: boolean;
  setShowUpload: (v: boolean) => void;
}) {
  const { data, isLoading, refetch } = useStaffCredentials(staff.id);
  const credentials = data?.data ?? [];
  const uploadMutation = useUploadCredential();
  const reviewMutation = useReviewCredential();
  const deleteMutation = useDeleteCredential();
  const canApprove = useAuthStore((s) =>
    s.hasPermission("staff-credential:approve"),
  );

  const [uploading, setUploading] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [form, setForm] = useState({
    type: "DEGREE" as CredentialType,
    title: "",
    description: "",
    issuedBy: "",
    issuedDate: "",
    expiryDate: "",
  });
  const setF = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const uploaded = await uploadImage(file);

      uploadMutation.mutate(
        {
          staffProfileId: staff.id,
          type: form.type,
          title: form.title || file.name,
          description: form.description || undefined,
          fileUrl: uploaded.url,
          fileKey: uploaded.key,
          issuedBy: form.issuedBy || undefined,
          issuedDate: form.issuedDate
            ? new Date(form.issuedDate).toISOString()
            : undefined,
          expiryDate: form.expiryDate
            ? new Date(form.expiryDate).toISOString()
            : undefined,
        },
        {
          onSuccess: () => {
            setShowUpload(false);
            setForm({
              type: "DEGREE",
              title: "",
              description: "",
              issuedBy: "",
              issuedDate: "",
              expiryDate: "",
            });
            refetch();
          },
        },
      );
    } catch {
      // Toast handled by mutation
    } finally {
      setUploading(false);
    }
  }

  function handleApprove(id: string) {
    reviewMutation.mutate(
      { id, staffProfileId: staff.id, action: "approve" },
      { onSuccess: () => refetch() },
    );
  }

  function handleReject(id: string) {
    reviewMutation.mutate(
      {
        id,
        staffProfileId: staff.id,
        action: "reject",
        rejectionReason: rejectionReason || undefined,
      },
      {
        onSuccess: () => {
          setRejectingId(null);
          setRejectionReason("");
          refetch();
        },
      },
    );
  }

  const busy = uploading || uploadMutation.isPending;

  return (
    <div className={PANE}>
      {showUpload && (
        <div className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-5">
          <p className="text-sm font-semibold text-foreground">
            Upload a credential
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Type">
              <Select
                value={form.type}
                onValueChange={(v) => setF("type", v as CredentialType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CREDENTIAL_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Title" htmlFor="credTitle">
              <Input
                id="credTitle"
                placeholder="e.g. BSc Nursing"
                value={form.title}
                onChange={(e) => setF("title", e.target.value)}
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Issued by" htmlFor="credIssuedBy">
              <Input
                id="credIssuedBy"
                placeholder="Institution"
                value={form.issuedBy}
                onChange={(e) => setF("issuedBy", e.target.value)}
              />
            </Field>
            <Field label="Issued date" htmlFor="credIssuedDate">
              <Input
                id="credIssuedDate"
                type="date"
                value={form.issuedDate}
                onChange={(e) => setF("issuedDate", e.target.value)}
              />
            </Field>
            <Field label="Expiry date" htmlFor="credExpiry">
              <Input
                id="credExpiry"
                type="date"
                value={form.expiryDate}
                onChange={(e) => setF("expiryDate", e.target.value)}
              />
            </Field>
          </div>

          <div className="mt-4">
            <Field label="Description (optional)" htmlFor="credDesc">
              <Input
                id="credDesc"
                placeholder="Brief description"
                value={form.description}
                onChange={(e) => setF("description", e.target.value)}
              />
            </Field>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <label
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors",
                busy || !form.title
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer hover:bg-primary/90",
              )}
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Choose file and upload
                </>
              )}
              <input
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                disabled={busy || !form.title}
                onChange={handleFileUpload}
              />
            </label>
            <Button variant="outline" onClick={() => setShowUpload(false)}>
              Cancel
            </Button>
            {!form.title && (
              <span className="text-xs text-muted-foreground">
                Add a title to enable upload. PDF, image or Word file.
              </span>
            )}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading credentials...
        </div>
      ) : credentials.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-5 w-5" />}
          title="No credentials yet"
          body="Upload degrees, licenses and certificates so a reviewer can verify them."
        />
      ) : (
        <div className="space-y-3">
          {credentials.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {c.title}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {CREDENTIAL_TYPE_LABELS[c.type]}
                    </Badge>
                  </div>
                  {c.description && (
                    <p className="text-sm text-muted-foreground">
                      {c.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {[
                      c.issuedBy && `Issued by ${c.issuedBy}`,
                      c.issuedDate && `on ${fmtDate(c.issuedDate)}`,
                      c.expiryDate && `expires ${fmtDate(c.expiryDate)}`,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <StatusBadge status={c.status} />
                  <a
                    href={c.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    View file
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {c.status === "REJECTED" && c.rejectionReason && (
                <p className="mt-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  Rejected: {c.rejectionReason}
                </p>
              )}

              {c.reviewedBy && c.status !== "PENDING" && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Reviewed by {c.reviewedBy.user.firstName}{" "}
                  {c.reviewedBy.user.lastName}
                  {c.reviewedAt && ` on ${fmtDate(c.reviewedAt)}`}
                </p>
              )}

              {c.status === "PENDING" && canApprove && (
                <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                  {rejectingId === c.id ? (
                    <>
                      <Input
                        placeholder="Reason for rejection"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        className="h-9 flex-1"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={reviewMutation.isPending}
                        onClick={() => handleReject(c.id)}
                      >
                        Confirm rejection
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRejectingId(null);
                          setRejectionReason("");
                        }}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        className="gap-1.5"
                        disabled={reviewMutation.isPending}
                        onClick={() => handleApprove(c.id)}
                      >
                        <FileCheck className="h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        disabled={reviewMutation.isPending}
                        onClick={() => setRejectingId(c.id)}
                      >
                        <FileX className="h-4 w-4" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              )}

              {c.status === "PENDING" && !canApprove && (
                <div className="mt-4 border-t border-border pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-destructive"
                    disabled={deleteMutation.isPending}
                    onClick={() =>
                      deleteMutation.mutate(
                        { id: c.id, staffProfileId: staff.id },
                        { onSuccess: () => refetch() },
                      )
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Dialog ────────────────────────────────────────────────────────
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
  const [tab, setTab] = useState<TabKey>("profile");
  const [showAdd, setShowAdd] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  // Same query keys as the tabs, so these are served from cache.
  const { data: aData } = useStaffAssignments(staff.id);
  const { data: cData } = useStaffCredentials(staff.id);
  const activeAssignments = (aData?.data ?? []).filter((a) => a.isActive).length;
  const pendingCredentials = (cData?.data ?? []).filter(
    (c) => c.status === "PENDING",
  ).length;

  const fullName = staffFullName(staff);
  const location = staffLocation(staff);
  const department = staffDepartment(staff);

  const nav: {
    key: TabKey;
    label: string;
    icon: React.ReactNode;
    count?: number;
    countLabel?: string;
  }[] = [
    { key: "profile", label: "Profile", icon: <User className="h-4 w-4" /> },
    {
      key: "assignments",
      label: "Assignments",
      icon: <MapPin className="h-4 w-4" />,
      count: activeAssignments,
    },
    {
      key: "credentials",
      label: "Credentials",
      icon: <ShieldCheck className="h-4 w-4" />,
      count: pendingCredentials,
      countLabel: "pending",
    },
  ];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={cn(
          "flex h-[min(46rem,92vh)] w-[calc(100vw-2rem)] max-w-6xl flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl md:flex-row",
        )}
      >
        {/* Left rail: who this is + navigation */}
        <aside className="flex shrink-0 flex-col border-b border-border bg-muted/30 md:w-72 md:border-b-0 md:border-r">
          <div className="flex items-center gap-3 p-5 md:flex-col md:items-start md:gap-4 md:p-6">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
              {initials(fullName)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-foreground">
                {fullName}
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {staff.jobTitle || "No job title"}
              </p>
              <div className="mt-2">
                {staff.isActive ? (
                  <Badge className="border-success bg-success-subtle text-success">
                    Active
                  </Badge>
                ) : (
                  <Badge variant="secondary">Inactive</Badge>
                )}
              </div>
            </div>
          </div>

          <div className="hidden space-y-2 px-6 pb-5 text-sm text-muted-foreground md:block">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {location?.name ?? "No location"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {department?.name ?? "No department"}
              </span>
            </div>
          </div>

          <nav
            aria-label="Staff sections"
            className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible md:border-t md:border-border md:p-3"
          >
            {nav.map((n) => {
              const active = tab === n.key;
              return (
                <button
                  key={n.key}
                  type="button"
                  onClick={() => setTab(n.key)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
                  )}
                >
                  {n.icon}
                  <span className="flex-1 text-left">{n.label}</span>
                  {!!n.count && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                      {n.count}
                      {n.countLabel ? ` ${n.countLabel}` : ""}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right pane */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {tab === "profile" && (
            <>
              <PaneHeader
                title="Profile"
                description="Name and email are managed on the user account."
              />
              <ProfileTab staff={staff} onClose={onClose} refetch={refetch} />
            </>
          )}

          {tab === "assignments" && (
            <>
              <PaneHeader
                title="Assignments"
                description="The locations and departments this person is assigned to."
                action={
                  !showAdd && (
                    <Button
                      size="sm"
                      className="gap-1.5"
                      onClick={() => setShowAdd(true)}
                    >
                      <Plus className="h-4 w-4" />
                      Add assignment
                    </Button>
                  )
                }
              />
              <AssignmentsTab
                staff={staff}
                showAdd={showAdd}
                setShowAdd={setShowAdd}
              />
            </>
          )}

          {tab === "credentials" && (
            <>
              <PaneHeader
                title="Credentials"
                description="Degrees, licenses and certificates, with their review status."
                action={
                  !showUpload && (
                    <Button
                      size="sm"
                      className="gap-1.5"
                      onClick={() => setShowUpload(true)}
                    >
                      <Upload className="h-4 w-4" />
                      Upload credential
                    </Button>
                  )
                }
              />
              <CredentialsTab
                staff={staff}
                showUpload={showUpload}
                setShowUpload={setShowUpload}
              />
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}