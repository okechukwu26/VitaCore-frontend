"use client";

import {
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MoreVertical,
  Phone,
  Trash2,
  Unlink,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TenantConnection } from "@/lib/api/transfers";
import {
  useRespondTenantConnectionMutation,
  useDeleteTenantConnectionMutation,
} from "@/hooks/mutation/transfers";

interface NetworkFacilityCardProps {
  connection: TenantConnection;
  currentTenantId?: string;
  onInitiateTransfer?: (partnerTenantId: string, partnerName: string) => void;
}

export function NetworkFacilityCard({
  connection,
  currentTenantId,
  onInitiateTransfer,
}: NetworkFacilityCardProps) {
  const respondMutation = useRespondTenantConnectionMutation();
  const deleteMutation = useDeleteTenantConnectionMutation();

  const isRequester = connection.requesterTenantId === currentTenantId;
  const partner = isRequester
    ? connection.receiverTenant
    : connection.requesterTenant;

  const isIncomingPending = !isRequester && connection.status === "PENDING";
  const isOutgoingPending = isRequester && connection.status === "PENDING";
  const isAccepted = connection.status === "ACCEPTED";

  function handleAccept() {
    respondMutation.mutate({ id: connection.id, action: "accept" });
  }

  function handleReject() {
    respondMutation.mutate({ id: connection.id, action: "reject" });
  }

  function handleDisconnect() {
    respondMutation.mutate({ id: connection.id, action: "disconnect" });
  }

  function handleDelete() {
    deleteMutation.mutate(connection.id);
  }

  return (
    <div className="p-4 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md shadow-xs flex flex-col justify-between gap-4 hover:border-border transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-11 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
            <Building2 className="size-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-sm text-foreground truncate">
                {partner.name}
              </h3>
              <Badge
                variant="outline"
                className="font-mono text-[10px] bg-muted/60 text-muted-foreground"
              >
                @{partner.slug}
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Connected since{" "}
              {new Date(connection.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <Badge
          variant="outline"
          className={
            isAccepted
              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px] font-bold"
              : connection.status === "PENDING"
                ? "bg-amber-500/10 text-amber-600 border-amber-500/30 text-[10px] font-bold"
                : "bg-slate-500/10 text-slate-600 border-slate-500/30 text-[10px]"
          }
        >
          {isIncomingPending
            ? "Incoming Request"
            : isOutgoingPending
              ? "Sent / Pending"
              : connection.status}
        </Badge>
      </div>

      {connection.notes && (
        <p className="text-xs text-muted-foreground bg-muted/30 p-2.5 rounded-xl italic">
          "{connection.notes}"
        </p>
      )}

      {/* Action Footer */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50">
        <div className="text-[11px] text-muted-foreground">
          {partner.phone && <span>{partner.phone}</span>}
          {partner.email && <span className="ml-2">· {partner.email}</span>}
        </div>

        <div className="flex items-center gap-2">
          {isIncomingPending && (
            <>
              <Button
                size="sm"
                className="h-8 px-3 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl gap-1"
                disabled={respondMutation.isPending}
                onClick={handleAccept}
              >
                <CheckCircle2 className="size-3.5" />
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-3 text-xs text-rose-600 hover:bg-rose-500/10 rounded-xl gap-1"
                disabled={respondMutation.isPending}
                onClick={handleReject}
              >
                <XCircle className="size-3.5" />
                Decline
              </Button>
            </>
          )}

          {isOutgoingPending && (
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 text-xs text-muted-foreground hover:text-rose-600 rounded-xl gap-1"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              Cancel Request
            </Button>
          )}

          {isAccepted && (
            <>
              {onInitiateTransfer && (
                <Button
                  size="sm"
                  className="h-8 px-3 text-xs bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl"
                  onClick={() => onInitiateTransfer(partner.id, partner.name)}
                >
                  Dispatch Patient
                </Button>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-lg"
                  >
                    <MoreVertical className="size-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-44 rounded-xl shadow-lg"
                >
                  <DropdownMenuItem
                    className="text-xs cursor-pointer gap-2 text-rose-600 focus:text-rose-600"
                    onClick={handleDisconnect}
                  >
                    <Unlink className="size-3.5" />
                    Disconnect Facility
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
