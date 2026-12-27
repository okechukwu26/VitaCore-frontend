"use client";

import { useState } from "react";
import {
  CheckCircle,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  FileX,
  Loader2,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useDeleteCredential,
  useReviewCredential,
  useUploadCredential,
  useUploadMyCredential,
} from "@/hooks/mutation/staff-credential";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  CREDENTIAL_TYPE_LABELS,
  type CredentialStatus,
  type CredentialType,
  type StaffCredential,
} from "@/lib/api/staff-credential";
import { uploadImage } from "@/lib/api/upload";
import { getSafeHttpUrl } from "@/lib/safe-url";

export const CREDENTIAL_TYPE_OPTIONS: {
  value: CredentialType;
  label: string;
}[] = [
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

export function CredentialStatusBadge({ status }: { status: CredentialStatus }) {
  const map: Record<
    CredentialStatus,
    { className: string; icon: React.ReactNode; label: string }
  > = {
    PENDING: {
      className: "border-warning bg-warning-subtle text-warning",
      icon: <Clock className="mr-1 h-3 w-3" />,
      label: "Pending review",
    },
    APPROVED: {
      className: "border-success bg-success-subtle text-success",
      icon: <CheckCircle className="mr-1 h-3 w-3" />,
      label: "Approved",
    },
    REJECTED: {
      className: "border-destructive bg-destructive-subtle text-destructive",
      icon: <XCircle className="mr-1 h-3 w-3" />,
      label: "Rejected",
    },
  };
  const current = map[status];
  return (
    <Badge className={current.className}>
      {current.icon}
      {current.label}
    </Badge>
  );
}

interface CredentialUploadFormProps {
  /** Omit to upload for the currently logged-in staff member (/me). */
  staffProfileId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function CredentialUploadForm({
  staffProfileId,
  onSuccess,
  onCancel,
}: CredentialUploadFormProps) {
  const uploadForStaffMutation = useUploadCredential();
  const uploadMineMutation = useUploadMyCredential();

  const [uploadingFile, setUploadingFile] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    type: "DEGREE" as CredentialType,
    title: "",
    description: "",
    issuedBy: "",
    issuedDate: "",
    expiryDate: "",
  });

  const isSubmitting =
    uploadingFile ||
    uploadForStaffMutation.isPending ||
    uploadMineMutation.isPending;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Please enter a credential title");
      return;
    }
    if (!selectedFile) {
      toast.error("Please choose a credential document to upload");
      return;
    }

    try {
      setUploadingFile(true);
      const uploaded = await uploadImage(selectedFile);

      const payload = {
        type: form.type,
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        fileUrl: uploaded.url,
        fileKey: uploaded.key,
        issuedBy: form.issuedBy.trim() || undefined,
        issuedDate: form.issuedDate
          ? new Date(form.issuedDate).toISOString()
          : undefined,
        expiryDate: form.expiryDate
          ? new Date(form.expiryDate).toISOString()
          : undefined,
      };

      const reset = () => {
        setSelectedFile(null);
        setForm({
          type: "DEGREE",
          title: "",
          description: "",
          issuedBy: "",
          issuedDate: "",
          expiryDate: "",
        });
        onSuccess?.();
      };

      if (staffProfileId) {
        uploadForStaffMutation.mutate(
          { ...payload, staffProfileId },
          { onSuccess: reset },
        );
      } else {
        uploadMineMutation.mutate(payload, { onSuccess: reset });
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to upload document file"));
    } finally {
      setUploadingFile(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-lg border border-border bg-muted/40 p-4"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">
          Upload credential document
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Credential type</Label>
          <Select
            value={form.type}
            onValueChange={(v) =>
              setForm((prev) => ({ ...prev, type: v as CredentialType }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CREDENTIAL_TYPE_OPTIONS.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="credTitle">Title</Label>
          <Input
            id="credTitle"
            placeholder="e.g. BSc Nursing, MSc Public Health, WAEC O-Level"
            value={form.title}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, title: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="credIssuedBy">Issuing institution</Label>
          <Input
            id="credIssuedBy"
            placeholder="e.g. University of Lagos"
            value={form.issuedBy}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, issuedBy: e.target.value }))
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="credIssuedDate">Issued date</Label>
          <Input
            id="credIssuedDate"
            type="date"
            value={form.issuedDate}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, issuedDate: e.target.value }))
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="credExpiry">Expiry date (optional)</Label>
          <Input
            id="credExpiry"
            type="date"
            value={form.expiryDate}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, expiryDate: e.target.value }))
            }
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="credDesc">Notes / description (optional)</Label>
        <Input
          id="credDesc"
          placeholder="Certificate number or relevant notes"
          value={form.description}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, description: e.target.value }))
          }
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="credFile">Document file (PDF, JPG, PNG, DOC, DOCX)</Label>
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="credFile"
            className="flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3 text-sm text-foreground hover:bg-muted transition-colors"
          >
            <Upload className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{selectedFile ? "Change file" : "Choose document"}</span>
            <input
              id="credFile"
              type="file"
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
              disabled={isSubmitting}
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            />
          </label>
          {selectedFile ? (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <FileText className="h-3.5 w-3.5 text-primary" />
              <span className="max-w-xs truncate">{selectedFile.name}</span>
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">
              Max 10 MB
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit credential"
          )}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

interface CredentialListProps {
  credentials: StaffCredential[];
  isLoading?: boolean;
  canApprove?: boolean;
  canDelete?: boolean;
  currentMembershipId?: string;
  isOwner?: boolean;
  showStaffOwner?: boolean;
  onChanged?: () => void;
}

export function CredentialList({
  credentials,
  isLoading,
  canApprove = false,
  canDelete = false,
  currentMembershipId,
  isOwner = false,
  showStaffOwner = false,
  onChanged,
}: CredentialListProps) {
  const reviewMutation = useReviewCredential();
  const deleteMutation = useDeleteCredential();
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  if (isLoading) {
    return (
      <p className="py-4 text-sm text-muted-foreground">
        Loading credentials...
      </p>
    );
  }

  if (credentials.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-muted/30 p-6 text-center">
        <p className="text-sm font-medium text-foreground">
          No credentials found
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Uploaded degrees, certificates, and licenses appear here for review.
        </p>
      </div>
    );
  }

  function handleApprove(c: StaffCredential) {
    reviewMutation.mutate(
      { id: c.id, staffProfileId: c.staffProfileId, action: "approve" },
      { onSuccess: () => onChanged?.() },
    );
  }

  function handleReject(c: StaffCredential) {
    reviewMutation.mutate(
      {
        id: c.id,
        staffProfileId: c.staffProfileId,
        action: "reject",
        rejectionReason: rejectionReason.trim() || undefined,
      },
      {
        onSuccess: () => {
          setRejectingId(null);
          setRejectionReason("");
          onChanged?.();
        },
      },
    );
  }

  return (
    <div className="space-y-3">
      {credentials.map((c) => {
        const isOwnCredential =
          Boolean(currentMembershipId) &&
          c.staffProfile?.membershipId === currentMembershipId;
        const canReviewThis = canApprove && (!isOwnCredential || isOwner);
        const canReviewRow = c.status === "PENDING" && canReviewThis;
        const canDeleteRow = c.status !== "APPROVED" && canDelete;
        const staffName = c.staffProfile?.membership?.user
          ? `${c.staffProfile.membership.user.firstName} ${c.staffProfile.membership.user.lastName}`.trim()
          : null;

        return (
          <div
            key={c.id}
            className="space-y-2 rounded-lg border border-border bg-card p-4"
          >
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {c.title}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {CREDENTIAL_TYPE_LABELS[c.type] ?? c.type}
                  </Badge>
                  <CredentialStatusBadge status={c.status} />
                </div>

                {showStaffOwner && staffName && (
                  <p className="text-xs font-medium text-foreground">
                    Staff: {staffName}
                    {c.staffProfile?.employeeNo && (
                      <span className="ml-1.5 font-mono text-muted-foreground">
                        ({c.staffProfile.employeeNo})
                      </span>
                    )}
                    {c.staffProfile?.jobTitle && (
                      <span className="ml-1.5 text-muted-foreground">
                        · {c.staffProfile.jobTitle}
                      </span>
                    )}
                  </p>
                )}

                {c.description && (
                  <p className="text-xs text-muted-foreground">
                    {c.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  {c.issuedBy && <span>Issued by: {c.issuedBy}</span>}
                  {c.issuedDate && (
                    <span>
                      Issued: {new Date(c.issuedDate).toLocaleDateString()}
                    </span>
                  )}
                  {c.expiryDate && (
                    <span>
                      Expires: {new Date(c.expiryDate).toLocaleDateString()}
                    </span>
                  )}
                  <span>
                    Uploaded: {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {getSafeHttpUrl(c.fileUrl) ? (
                  <a
                    href={getSafeHttpUrl(c.fileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-primary hover:bg-muted transition-colors"
                  >
                    <ExternalLink className="h-3 w-3" />
                    View document
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Invalid URL
                  </span>
                )}
              </div>
            </div>

            {c.status === "REJECTED" && c.rejectionReason && (
              <div className="rounded-md border border-destructive bg-destructive-subtle px-3 py-2 text-xs text-destructive">
                Rejection reason: {c.rejectionReason}
              </div>
            )}

            {c.reviewedBy && c.status !== "PENDING" && (
              <p className="text-xs text-muted-foreground">
                Reviewed by {c.reviewedBy.user.firstName}{" "}
                {c.reviewedBy.user.lastName}
                {c.reviewedAt &&
                  ` on ${new Date(c.reviewedAt).toLocaleDateString()}`}
              </p>
            )}

            {(canReviewRow || canDeleteRow) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
                {canReviewRow ? (
                  rejectingId === c.id ? (
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <Input
                        placeholder="Enter rejection reason"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        className="h-8 flex-1 text-xs"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="h-8 text-xs"
                        disabled={reviewMutation.isPending}
                        onClick={() => handleReject(c)}
                      >
                        Confirm reject
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs"
                        onClick={() => {
                          setRejectingId(null);
                          setRejectionReason("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 gap-1 text-xs"
                        disabled={reviewMutation.isPending}
                        onClick={() => handleApprove(c)}
                      >
                        <FileCheck className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1 text-xs"
                        disabled={reviewMutation.isPending}
                        onClick={() => setRejectingId(c.id)}
                      >
                        <FileX className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
                  )
                ) : (
                  <span />
                )}

                {canDeleteRow && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1 text-xs text-destructive"
                    disabled={deleteMutation.isPending}
                    onClick={() =>
                      deleteMutation.mutate(
                        { id: c.id, staffProfileId: c.staffProfileId },
                        { onSuccess: () => onChanged?.() },
                      )
                    }
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </Button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
