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
  ACTIVE: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  PENDING: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  LOCKED: "bg-orange-500/10 text-orange-600 border-orange-500/30",
  SUSPENDED: "bg-rose-500/10 text-rose-600 border-rose-500/30",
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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 rounded-2xl border-border/70 shadow-2xl">
        {/* Banner Header */}
        <div className="bg-gradient-to-r from-primary via-sky-600 to-teal-600 p-6 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md text-xl font-bold text-white shadow-inner border border-white/30">
                <Radio className="size-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold tracking-tight">
                    {patient.firstName} {patient.lastName}
                  </h2>
                  <Badge
                    variant="outline"
                    className="bg-white/20 text-white border-white/40 font-mono text-[11px]"
                  >
                    {patient.medicalRecordNo}
                  </Badge>
                </div>
                <p className="text-xs text-white/80 mt-1">
                  Portal Account ID: <span className="font-mono">{account.id}</span>
                </p>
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
            <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <KeyRound className="size-4 text-sky-500" />
                Portal Access Status
              </h3>
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">Authorized Email</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5 mt-0.5">
                    <Mail className="size-3.5 text-sky-500" />
                    {patient.email}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Email Verification</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {account.emailVerified ? (
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]">
                        <CheckCircle2 className="size-3 mr-1" /> Verified
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[10px]">
                        Pending Verification
                      </Badge>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Created / Enrolled On</span>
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
            <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <User className="size-4 text-teal-500" />
                Linked Patient Profile
              </h3>
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">Phone Number</span>
                  <span className="font-medium text-foreground flex items-center gap-1.5 mt-0.5">
                    <Phone className="size-3.5 text-muted-foreground" />
                    {patient.phone || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Facility Location</span>
                  <span className="font-medium text-foreground">
                    {patient.primaryLocation?.name || "Main Hospital"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">Address</span>
                  <span className="font-medium text-foreground flex items-center gap-1.5 mt-0.5">
                    <MapPin className="size-3.5 text-muted-foreground shrink-0" />
                    {formatAddress()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Status Toolbar */}
          <div className="p-4 rounded-xl border border-border/70 bg-muted/20 space-y-3">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Shield className="size-4 text-primary" />
              Manage Account Access & Security
            </h4>
            <div className="flex flex-wrap gap-2">
              {account.status === "PENDING" && (
                <Button
                  size="sm"
                  className="rounded-xl text-xs bg-gradient-to-r from-primary to-sky-600 text-white font-semibold gap-1.5 shadow-xs"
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
                  className="rounded-xl text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20 font-semibold gap-1.5"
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
                  className="rounded-xl text-xs bg-amber-500/10 text-amber-600 border-amber-500/30 hover:bg-amber-500/20 font-semibold gap-1.5"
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
                  className="rounded-xl text-xs bg-orange-500/10 text-orange-600 border-orange-500/30 hover:bg-orange-500/20 font-semibold gap-1.5"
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
                  className="rounded-xl text-xs bg-slate-500/10 text-slate-600 border-slate-500/30 hover:bg-slate-500/20 font-semibold gap-1.5"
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
                  className="rounded-xl text-xs bg-rose-600 hover:bg-rose-700 font-semibold gap-1.5 ml-auto"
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
