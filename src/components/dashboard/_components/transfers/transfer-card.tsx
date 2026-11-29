"use client";

import {
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  MoreVertical,
  Pencil,
  Trash2,
  Truck,
  X,
  XCircle,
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
import type {
  PatientTransfer,
  PatientTransferStatus,
  TransferUrgency,
} from "@/lib/api/transfers";
import { useUpdateTransferStatusMutation } from "@/hooks/mutation/transfers";
import { useAuthStore } from "@/stores/auth-store";

const URGENCY_STYLES: Record<TransferUrgency, string> = {
  LOW: "bg-slate-500/10 text-slate-600 border-slate-500/30",
  MEDIUM: "bg-info-subtle text-info border-info",
  HIGH: "bg-warning-subtle text-warning border-warning font-semibold",
  EMERGENCY: "bg-destructive-subtle text-destructive border-destructive font-bold",
};

const STATUS_STYLES: Record<PatientTransferStatus, string> = {
  PENDING: "bg-warning-subtle text-warning border-warning",
  APPROVED: "bg-info-subtle text-info border-info",
  IN_TRANSIT: "bg-info-subtle text-info border-indigo-500/30 font-bold",
  COMPLETED: "bg-success-subtle text-success border-success font-bold",
  REJECTED: "bg-destructive-subtle text-destructive border-destructive",
  CANCELLED: "bg-slate-500/10 text-slate-600 border-slate-500/30",
};

interface TransferCardProps {
  transfer: PatientTransfer;
  onView?: (transfer: PatientTransfer) => void;
  onEdit?: (transfer: PatientTransfer) => void;
  onDelete?: (transfer: PatientTransfer) => void;
}

export function TransferCard({
  transfer,
  onView,
  onEdit,
  onDelete,
}: TransferCardProps) {
  const updateStatusMutation = useUpdateTransferStatusMutation(transfer.id);
  const currentTenantId = useAuthStore((state) => state.tenant?.id);
  const isSource = transfer.sourceTenantId === currentTenantId;
  const isDestination = transfer.destinationTenantId === currentTenantId;

  function handleStatus(status: PatientTransferStatus) {
    updateStatusMutation.mutate({ status });
  }

  return (
    <div className="border-b border-border p-4 last:border-b-0 hover:bg-muted/20 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div
          className="flex items-center gap-3 min-w-0 cursor-pointer"
          onClick={() => onView?.(transfer)}
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <Ambulance className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate">
              {transfer.patientName}
            </p>
            <p className="text-xs font-mono text-muted-foreground">
              {transfer.mrn}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Badge
            variant="outline"
            className={`${STATUS_STYLES[transfer.status]} text-xs font-semibold cursor-pointer`}
            onClick={() => onView?.(transfer)}
          >
            {transfer.status.replace("_", " ")}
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
                onClick={() => onView?.(transfer)}
              >
                <Eye className="size-3.5 text-info" />
                View Details & Logs
              </DropdownMenuItem>
              {isSource && <DropdownMenuItem
                className="text-xs cursor-pointer gap-2"
                onClick={() => onEdit?.(transfer)}
              >
                <Pencil className="size-3.5 text-primary" />
                Edit Details
              </DropdownMenuItem>}

              {transfer.status === "PENDING" && isDestination && (
                <>
                  <DropdownMenuItem
                    className="text-xs cursor-pointer gap-2 text-destructive"
                    onClick={() => handleStatus("REJECTED")}
                  >
                    <XCircle className="size-3.5" />
                    Reject Transfer
                  </DropdownMenuItem>
                </>
              )}

              {transfer.status === "APPROVED" && isSource && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-info"
                  onClick={() => handleStatus("IN_TRANSIT")}
                >
                  <Truck className="size-3.5" />
                  Dispatch (In-Transit)
                </DropdownMenuItem>
              )}

              {transfer.status === "IN_TRANSIT" && isDestination && (
                <DropdownMenuItem
                  className="text-xs cursor-pointer gap-2 text-success"
                  onClick={() => handleStatus("COMPLETED")}
                >
                  <CheckCircle2 className="size-3.5" />
                  Mark Completed
                </DropdownMenuItem>
              )}

              {isSource && <><DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-xs cursor-pointer gap-2 text-destructive focus:text-destructive"
                onClick={() => onDelete?.(transfer)}
              >
                <Trash2 className="size-3.5" />
                Delete Record
              </DropdownMenuItem></>}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="mt-3 space-y-2 text-xs">
        <div className="flex items-center gap-1.5 text-foreground">
          <Building2 className="size-3.5 text-muted-foreground shrink-0" />
          <span className="font-medium truncate">{transfer.destinationFacility}</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className={`${URGENCY_STYLES[transfer.urgency]} text-xs`}>
            {transfer.urgency}
          </Badge>
          <Badge variant="outline" className="bg-muted text-muted-foreground text-xs">
            {transfer.transportMode.replace("_", " ")}
          </Badge>
        </div>

        <p className="text-muted-foreground line-clamp-2 text-xs pt-1">
          {transfer.transferReason}
        </p>

        {transfer.receivingDoctor && (
          <p className="text-xs text-muted-foreground">
            Receiving Doctor: <span className="font-medium text-foreground">{transfer.receivingDoctor}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export function TransferCardList({
  transfers,
  onView,
  onEdit,
  onDelete,
}: {
  transfers: PatientTransfer[];
  onView?: (transfer: PatientTransfer) => void;
  onEdit?: (transfer: PatientTransfer) => void;
  onDelete?: (transfer: PatientTransfer) => void;
}) {
  return (
    <div className="divide-y divide-border/60">
      {transfers.map((t) => (
        <TransferCard
          key={t.id}
          transfer={t}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
