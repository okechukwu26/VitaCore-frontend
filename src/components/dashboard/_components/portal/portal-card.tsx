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
  ACTIVE: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  PENDING: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  LOCKED: "bg-orange-500/10 text-orange-600 border-orange-500/30",
  SUSPENDED: "bg-rose-500/10 text-rose-600 border-rose-500/30",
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
    <div className="border-b border-border/60 p-4 last:border-b-0 hover:bg-muted/20 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div
          className="flex items-center gap-3 min-w-0 cursor-pointer"
          onClick={() => onView?.(account)}
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-sky-600 text-xs font-bold text-white shadow-xs">
            <Radio className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate">
              {patient.firstName} {patient.lastName}
            </p>
            <p className="text-[10px] font-mono text-muted-foreground">
              {patient.medicalRecordNo}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Badge
            variant="outline"
            className={`${STATUS_BADGE_CLASSES[account.status]} text-[10px] font-semibold cursor-pointer`}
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
            <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg">
              <DropdownMenuItem
                className="text-xs cursor-pointer gap-2"
                onClick={() => onView?.(account)}
              >
                <Eye className="size-3.5 text-sky-500" />
                View Account Details
              </DropdownMenuItem>

              {account.status === "PENDING" && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-sky-600 font-semibold"
                  disabled={resendMutation.isPending}
                  onClick={() => resendMutation.mutate(account.id)}
                >
                  <Send className="size-3.5" />
                  Resend Invitation
                </DropdownMenuItem>
              )}

              {account.status !== "ACTIVE" && account.status !== "PENDING" && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-emerald-600"
                  onClick={() => handleAction("reactivate")}
                >
                  <UserCheck className="size-3.5" />
                  Reactivate Access
                </DropdownMenuItem>
              )}

              {account.status === "ACTIVE" && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-amber-600"
                  onClick={() => handleAction("suspend")}
                >
                  <UserX className="size-3.5" />
                  Suspend Access
                </DropdownMenuItem>
              )}

              {account.status === "LOCKED" && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-orange-600"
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
                className="text-xs cursor-pointer gap-2 text-rose-600 focus:text-rose-600"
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
        <div className="text-[10px] text-muted-foreground col-span-2 pt-1">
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
