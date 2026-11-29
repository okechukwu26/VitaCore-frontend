"use client";

import {
  Activity,
  CheckCircle2,
  Eye,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  MoreVertical,
  Phone,
  Radio,
  Send,
  Trash2,
  Unlock,
  UserCheck,
  UserX,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PatientPortalAccount, PatientAccountStatus } from "@/interface/patient";
import {
  useUpdatePortalAccountStatusMutation,
  useResendPortalInviteMutation,
} from "@/hooks/mutation/operations";

const STATUS_BADGE_CLASSES: Record<PatientAccountStatus, string> = {
  ACTIVE: "bg-success-subtle text-success border-success",
  PENDING: "bg-warning-subtle text-warning border-warning",
  LOCKED: "bg-warning-subtle text-warning border-orange-500/30",
  SUSPENDED: "bg-destructive-subtle text-destructive border-destructive",
  DISABLED: "bg-slate-500/10 text-slate-600 border-slate-500/30",
};

interface PortalCardProps {
  account: PatientPortalAccount;
  onView?: (account: PatientPortalAccount) => void;
  onDelete?: (account: PatientPortalAccount) => void;
}

export function PortalCard({ account, onView, onDelete }: PortalCardProps) {
  const updateStatusMutation = useUpdatePortalAccountStatusMutation(account.id);
  const resendMutation = useResendPortalInviteMutation();
  const patient = account.patient;

  function handleAction(action: "suspend" | "reactivate" | "unlock" | "disable") {
    updateStatusMutation.mutate({ action });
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
    <div className="border-b border-border p-4 last:border-b-0 hover:bg-muted/20 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div
          className="flex items-center gap-3 min-w-0 cursor-pointer"
          onClick={() => onView?.(account)}
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground shadow-xs">
            <Radio className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate">
              {patient.firstName} {patient.lastName}
            </p>
            <p className="text-xs font-mono text-muted-foreground">
              {patient.medicalRecordNo}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Badge
            variant="outline"
            className={`${STATUS_BADGE_CLASSES[account.status]} text-xs font-semibold cursor-pointer`}
            onClick={() => onView?.(account)}
          >
            {account.status}
          </Badge>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-7 rounded-lg">
                <MoreVertical className="size-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-lg shadow-lg">
              <DropdownMenuItem
                className="text-xs cursor-pointer gap-2"
                onClick={() => onView?.(account)}
              >
                <Eye className="size-3.5 text-info" />
                View Account Details
              </DropdownMenuItem>

              {account.status === "PENDING" && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-info font-semibold"
                  disabled={resendMutation.isPending}
                  onClick={() => resendMutation.mutate(account.id)}
                >
                  <Send className="size-3.5" />
                  Resend Invitation
                </DropdownMenuItem>
              )}

              {account.status !== "ACTIVE" && account.status !== "PENDING" && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-success"
                  onClick={() => handleAction("reactivate")}
                >
                  <UserCheck className="size-3.5" />
                  Reactivate Access
                </DropdownMenuItem>
              )}

              {account.status === "ACTIVE" && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-warning"
                  onClick={() => handleAction("suspend")}
                >
                  <UserX className="size-3.5" />
                  Suspend Access
                </DropdownMenuItem>
              )}

              {account.status === "LOCKED" && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-warning"
                  onClick={() => handleAction("unlock")}
                >
                  <Unlock className="size-3.5" />
                  Unlock Account
                </DropdownMenuItem>
              )}

              {account.status !== "DISABLED" && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-slate-600"
                  onClick={() => handleAction("disable")}
                >
                  <Lock className="size-3.5" />
                  Disable Access
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-xs cursor-pointer gap-2 text-destructive focus:text-destructive"
                onClick={() => onDelete?.(account)}
              >
                <Trash2 className="size-3.5" />
                Revoke Access
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-3 text-xs">
        <div className="flex items-center gap-1.5 text-foreground">
          <Mail className="size-3 text-muted-foreground" />
          <span className="truncate">{patient.email}</span>
        </div>
        <div className="flex items-center gap-1.5 text-foreground">
          <Phone className="size-3 text-muted-foreground" />
          <span>{patient.phone || "—"}</span>
        </div>
        <div className="flex items-center gap-1.5 text-foreground col-span-2">
          <MapPin className="size-3 text-muted-foreground shrink-0" />
          <span className="truncate">{formatAddress()}</span>
        </div>
        <div className="text-xs text-muted-foreground col-span-2 pt-1">
          <span>Facility: </span>
          <span className="font-semibold text-foreground">
            {patient.primaryLocation?.name || "Main Location"}
          </span>
        </div>
      </div>
    </div>
  );
}

export function PortalCardList({
  accounts,
  onView,
  onDelete,
}: {
  accounts: PatientPortalAccount[];
  onView?: (account: PatientPortalAccount) => void;
  onDelete?: (account: PatientPortalAccount) => void;
}) {
  return (
    <div className="divide-y divide-border/60">
      {accounts.map((acc) => (
        <PortalCard
          key={acc.id}
          account={acc}
          onView={onView}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
