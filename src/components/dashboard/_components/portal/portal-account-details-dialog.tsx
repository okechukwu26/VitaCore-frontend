"use client";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  Radio,
  Send,
  Shield,
  Trash2,
  Unlock,
  User,
  UserCheck,
  UserX,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useUpdatePortalAccountStatusMutation,
  useResendPortalInviteMutation,
} from "@/hooks/mutation/operations";
import type { PatientPortalAccount, PatientAccountStatus } from "@/interface/patient";

interface PortalAccountDetailsDialogProps {
  account: PatientPortalAccount | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete?: (account: PatientPortalAccount) => void;
}

const STATUS_BADGE_CLASSES: Record<PatientAccountStatus, string> = {
  ACTIVE: "bg-success-subtle text-success border-success",
  PENDING: "bg-warning-subtle text-warning border-warning",
  LOCKED: "bg-warning-subtle text-warning border-orange-500/30",
  SUSPENDED: "bg-destructive-subtle text-destructive border-destructive",
  DISABLED: "bg-slate-500/10 text-slate-600 border-slate-500/30",
};

export function PortalAccountDetailsDialog({
  account,
  open,
  onOpenChange,
  onDelete,
}: PortalAccountDetailsDialogProps) {
  const updateStatusMutation = useUpdatePortalAccountStatusMutation(
    account?.id ?? ""
  );
  const resendInviteMutation = useResendPortalInviteMutation();

  if (!account) return null;

  const patient = account.patient;

  function handleAction(action: "suspend" | "reactivate" | "unlock" | "disable") {
    if (!account) return;
    updateStatusMutation.mutate(
      { action },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  }

  function formatAddress(): string {
    const parts = [
      patient.address,
      patient.city,
      patient.stateProvince,
      patient.country,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : "—";
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 rounded-lg border-border shadow-lg">
        {/* Banner Header */}
        <div className="bg-primary p-6 text-primary-foreground">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/20 text-xl font-semibold text-primary-foreground border border-primary-foreground/30">
                <Radio className="size-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold tracking-tight">
                    {patient.firstName} {patient.lastName}
                  </h2>
                  <Badge
                    variant="outline"
                    className="bg-white/20 text-white border-white/40 font-mono text-xs"
                  >
                    {patient.medicalRecordNo}
                  </Badge>
                </div>

              </div>
            </div>

            <Badge
              variant="outline"
              className="self-start sm:self-auto bg-white/20 text-white border-white/40 text-xs px-3 py-1 font-bold"
            >
              {account.status}
            </Badge>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Account Credentials & Status */}
            <div className="p-4 rounded-lg border border-border bg-card space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <KeyRound className="size-4 text-info" />
                Portal Access Status
              </h3>
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="text-muted-foreground block text-xs">Authorized Email</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5 mt-0.5">
                    <Mail className="size-3.5 text-info" />
                    {patient.email}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Email Verification</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {account.emailVerified ? (
                      <Badge variant="outline" className="bg-success-subtle text-success border-success text-xs">
                        <CheckCircle2 className="size-3 mr-1" /> Verified
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-warning-subtle text-warning border-warning text-xs">
                        Pending Verification
                      </Badge>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Created / Enrolled On</span>
                  <span className="font-medium text-foreground flex items-center gap-1.5 mt-0.5">
                    <Clock className="size-3.5 text-muted-foreground" />
                    {account.createdAt
                      ? `${new Date(account.createdAt).toLocaleDateString()} at ${new Date(account.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      : "Recently Enrolled"}
                  </span>
                </div>
              </div>
            </div>

            {/* Linked Patient Profile */}
            <div className="p-4 rounded-lg border border-border bg-card space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <User className="size-4 text-primary" />
                Linked Patient Profile
              </h3>
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="text-muted-foreground block text-xs">Phone Number</span>
                  <span className="font-medium text-foreground flex items-center gap-1.5 mt-0.5">
                    <Phone className="size-3.5 text-muted-foreground" />
                    {patient.phone || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Facility Location</span>
                  <span className="font-medium text-foreground">
                    {patient.primaryLocation?.name || "Main Hospital"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Address</span>
                  <span className="font-medium text-foreground flex items-center gap-1.5 mt-0.5">
                    <MapPin className="size-3.5 text-muted-foreground shrink-0" />
                    {formatAddress()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Status Toolbar */}
          <div className="p-4 rounded-lg border border-border bg-muted/20 space-y-3">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Shield className="size-4 text-primary" />
              Manage Account Access & Security
            </h4>
            <div className="flex flex-wrap gap-2">
              {account.status === "PENDING" && (
                <Button
                  size="sm"
                  className="rounded-lg text-xs bg-primary text-primary-foreground font-semibold gap-1.5 shadow-xs"
                  disabled={resendInviteMutation.isPending}
                  onClick={() => resendInviteMutation.mutate(account.id)}
                >
                  <Send className="size-3.5" />
                  {resendInviteMutation.isPending ? "Resending..." : "Resend Invitation"}
                </Button>
              )}

              {account.status !== "ACTIVE" && account.status !== "PENDING" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg text-xs bg-success-subtle text-success border-success hover:bg-success-subtle font-semibold gap-1.5"
                  disabled={updateStatusMutation.isPending}
                  onClick={() => handleAction("reactivate")}
                >
                  <UserCheck className="size-3.5" />
                  Reactivate Access
                </Button>
              )}

              {account.status === "ACTIVE" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg text-xs bg-warning-subtle text-warning border-warning hover:bg-warning-subtle font-semibold gap-1.5"
                  disabled={updateStatusMutation.isPending}
                  onClick={() => handleAction("suspend")}
                >
                  <UserX className="size-3.5" />
                  Suspend Access
                </Button>
              )}

              {account.status === "LOCKED" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg text-xs bg-warning-subtle text-warning border-orange-500/30 hover:bg-warning-subtle font-semibold gap-1.5"
                  disabled={updateStatusMutation.isPending}
                  onClick={() => handleAction("unlock")}
                >
                  <Unlock className="size-3.5" />
                  Unlock Account
                </Button>
              )}

              {account.status !== "DISABLED" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg text-xs bg-slate-500/10 text-slate-600 border-slate-500/30 hover:bg-slate-500/20 font-semibold gap-1.5"
                  disabled={updateStatusMutation.isPending}
                  onClick={() => handleAction("disable")}
                >
                  <Lock className="size-3.5" />
                  Disable Access
                </Button>
              )}

              {onDelete && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="rounded-lg text-xs bg-destructive-subtle hover:bg-destructive-subtle font-semibold gap-1.5 ml-auto"
                  onClick={() => onDelete(account)}
                >
                  <Trash2 className="size-3.5" />
                  Revoke & Delete
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
