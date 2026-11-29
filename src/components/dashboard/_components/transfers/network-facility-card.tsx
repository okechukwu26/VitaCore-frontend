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
    <div className="p-4 rounded-lg border border-border bg-card shadow-xs flex flex-col justify-between gap-4 hover:border-border transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-11 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold shadow-xs shrink-0">
            <Building2 className="size-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-sm text-foreground truncate">
                {partner.name}
              </h3>
              <Badge
                variant="outline"
                className="font-mono text-xs bg-muted text-muted-foreground"
              >
                @{partner.slug}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Connected since{" "}
              {new Date(connection.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <Badge
          variant="outline"
          className={
            isAccepted
              ? "bg-success-subtle text-success border-success text-xs font-bold"
              : connection.status === "PENDING"
                ? "bg-warning-subtle text-warning border-warning text-xs font-bold"
                : "bg-slate-500/10 text-slate-600 border-slate-500/30 text-xs"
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
        <p className="text-xs text-muted-foreground bg-muted p-2.5 rounded-lg italic">
          "{connection.notes}"
        </p>
      )}

      {/* Action Footer */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
        <div className="text-xs text-muted-foreground">
          {partner.phone && <span>{partner.phone}</span>}
          {partner.email && <span className="ml-2">· {partner.email}</span>}
        </div>

        <div className="flex items-center gap-2">
          {isIncomingPending && (
            <>
              <Button
                size="sm"
                className="h-8 px-3 text-xs bg-success-subtle hover:bg-success-subtle text-success font-semibold rounded-lg gap-1"
                disabled={respondMutation.isPending}
                onClick={handleAccept}
              >
                <CheckCircle2 className="size-3.5" />
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-3 text-xs text-destructive hover:bg-destructive-subtle rounded-lg gap-1"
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
              className="h-8 px-3 text-xs text-muted-foreground hover:text-destructive rounded-lg gap-1"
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
                  className="h-8 px-3 text-xs bg-info-subtle hover:bg-info-subtle text-info font-semibold rounded-lg"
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
                  className="w-44 rounded-lg shadow-lg"
                >
                  <DropdownMenuItem
                    className="text-xs cursor-pointer gap-2 text-destructive focus:text-destructive"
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
