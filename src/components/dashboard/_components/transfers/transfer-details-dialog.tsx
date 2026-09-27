"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Heart,
  MapPin,
  Pencil,
  Shield,
  Trash2,
  Truck,
  User,
  X,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetAllLocations } from "@/hooks";
import { useUpdateTransferStatusMutation } from "@/hooks/mutation/transfers";
import { useAuthStore } from "@/stores/auth-store";
import type {
  PatientTransfer,
  PatientTransferStatus,
  TransferUrgency,
} from "@/lib/api/transfers";

interface TransferDetailsDialogProps {
  transfer: PatientTransfer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (transfer: PatientTransfer) => void;
  onDelete?: (transfer: PatientTransfer) => void;
}

const URGENCY_STYLES: Record<TransferUrgency, string> = {
  LOW: "bg-slate-500/10 text-slate-600 border-slate-500/30",
  MEDIUM: "bg-sky-500/10 text-sky-600 border-sky-500/30",
  HIGH: "bg-amber-500/10 text-amber-600 border-amber-500/30 font-semibold",
  EMERGENCY:
    "bg-rose-500/10 text-rose-600 border-rose-500/30 font-bold animate-pulse",
};

export function TransferDetailsDialog({
  transfer,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: TransferDetailsDialogProps) {
  const updateStatusMutation = useUpdateTransferStatusMutation(
    transfer?.id ?? "",
  );
  const { data: locations = [] } = useGetAllLocations();
  const currentTenantId = useAuthStore((state) => state.tenant?.id);

  const [isAccepting, setIsAccepting] = useState(false);
  const [destinationLocationId, setDestinationLocationId] = useState("");

  // Reset the acceptance step whenever the dialog closes/reopens or the
  // transfer changes, so a stale selection never carries over.
  useEffect(() => {
    setIsAccepting(false);
    setDestinationLocationId("");
  }, [open, transfer?.id]);

  if (!transfer) return null;
  const isSource = transfer.sourceTenantId === currentTenantId;
  const isDestination = transfer.destinationTenantId === currentTenantId;

  function handleStatus(status: PatientTransferStatus) {
    if (!transfer) return;
    updateStatusMutation.mutate(
      { status, destinationLocationId },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  }

  function handleAccept() {
    if (!transfer || !destinationLocationId) return;
    updateStatusMutation.mutate(
      { status: "APPROVED", destinationLocationId },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl  max-h-[90vh] overflow-y-auto p-0 rounded-2xl border-border/70 shadow-2xl">
        {/* Banner */}
        <div className="bg-gradient-to-r from-teal-700 via-sky-700 to-indigo-700 p-6 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md text-xl font-bold text-white shadow-inner border border-white/30">
                <Truck className="size-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold tracking-tight">
                    {transfer.patientName}
                  </h2>
                  <Badge
                    variant="outline"
                    className="bg-white/20 text-white border-white/40 font-mono text-[11px]"
                  >
                    {transfer.mrn}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="bg-white/20 text-white border-white/40 font-bold text-[11px]"
                  >
                    {transfer.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-xs text-white/80 mt-1">
                  Transfer Dispatch ID:{" "}
                  <span className="font-mono">{transfer.id}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {onEdit && isSource && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="rounded-xl text-xs bg-white/90 text-sky-900 hover:bg-white font-semibold gap-1.5"
                  onClick={() => onEdit(transfer)}
                >
                  <Pencil className="size-3.5" />
                  Edit
                </Button>
              )}
              {onDelete && isSource && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="rounded-xl text-xs bg-rose-600/80 hover:bg-rose-600 text-white font-semibold gap-1.5"
                  onClick={() => onDelete(transfer)}
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Routing Journey Banner */}
          <div className="p-4 rounded-xl border border-border/70 bg-card/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center font-bold">
                <Building2 className="size-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Origin Hospital
                </span>
                <p className="font-semibold text-sm text-foreground">
                  {transfer.sourceTenant?.name || "Referring Center"}
                </p>
              </div>
            </div>

            <div className="hidden sm:flex flex-col items-center px-4">
              <span className="text-[10px] text-muted-foreground font-semibold mb-1">
                {transfer.transportMode.replace("_", " ")}
              </span>
              <div className="flex items-center gap-2 text-primary">
                <div className="h-0.5 w-12 bg-primary/40" />
                <ArrowRight className="size-4" />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center font-bold">
                <Building2 className="size-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Destination Hospital
                </span>
                <p className="font-semibold text-sm text-foreground">
                  {transfer.destinationFacility}
                </p>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Clinical Information */}
            <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <FileText className="size-4 text-sky-500" />
                Clinical Indication & Urgency
              </h3>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Primary Transfer Reason
                  </span>
                  <p className="font-semibold text-foreground mt-0.5">
                    {transfer.transferReason}
                  </p>
                </div>
                {transfer.clinicalSummary && (
                  <div>
                    <span className="text-muted-foreground block text-[11px]">
                      Clinical Handover Summary
                    </span>
                    <p className="text-muted-foreground mt-0.5 leading-relaxed">
                      {transfer.clinicalSummary}
                    </p>
                  </div>
                )}
                <div className="flex items-center gap-2 pt-1">
                  <Badge
                    variant="outline"
                    className={URGENCY_STYLES[transfer.urgency]}
                  >
                    Urgency: {transfer.urgency}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="bg-muted text-muted-foreground"
                  >
                    Mode: {transfer.transportMode.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Care Team & Dispatch */}
            <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <User className="size-4 text-teal-500" />
                Medical Escort & Receiving Staff
              </h3>
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Receiving Physician
                  </span>
                  <span className="font-semibold text-foreground">
                    {transfer.receivingDoctor || "Attending Medical Officer"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Accompanying Nurse / Paramedic
                  </span>
                  <span className="font-semibold text-foreground">
                    {transfer.accompanyingNurse || "Clinical Transit Escort"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Dispatched By
                  </span>
                  <span className="text-muted-foreground">
                    {transfer.dispatchedByMembership
                      ? `${transfer.dispatchedByMembership.user.firstName} ${transfer.dispatchedByMembership.user.lastName}`
                      : "Staff Coordinator"}
                  </span>
                </div>
              </div>
            </div>

            {/* Patient Demographics */}
            <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Heart className="size-4 text-rose-500" />
                Patient Demographics
              </h3>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Blood Group
                  </span>
                  <span className="font-bold text-rose-600">
                    {transfer.bloodGroup || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Gender
                  </span>
                  <span className="font-medium text-foreground">
                    {transfer.gender || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Date of Birth
                  </span>
                  <span className="font-medium text-foreground">
                    {transfer.dateOfBirth || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    MRN Identifier
                  </span>
                  <span className="font-mono text-foreground">
                    {transfer.mrn}
                  </span>
                </div>
              </div>
            </div>

            {/* Timeline & Timestamps */}
            <div className="p-4 rounded-xl border border-border/70 bg-card/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Clock className="size-4 text-primary" />
                Transit Logs & Timestamps
              </h3>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Created At
                  </span>
                  <span className="text-foreground">
                    {new Date(transfer.createdAt).toLocaleString()}
                  </span>
                </div>
                {transfer.dispatchedAt && (
                  <div>
                    <span className="text-muted-foreground block text-[11px]">
                      Dispatched In-Transit At
                    </span>
                    <span className="text-indigo-600 font-semibold">
                      {new Date(transfer.dispatchedAt).toLocaleString()}
                    </span>
                  </div>
                )}
                {transfer.completedAt && (
                  <div>
                    <span className="text-muted-foreground block text-[11px]">
                      Completed / Received At
                    </span>
                    <span className="text-emerald-600 font-semibold">
                      {new Date(transfer.completedAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Status Workflow Action Toolbar */}
          <div className="p-4 rounded-xl border border-border/70 bg-muted/20 space-y-3">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Shield className="size-4 text-primary" />
              Transfer Transit Workflow Actions
            </h4>
            <div className="flex flex-wrap gap-2">
              {transfer.status === "PENDING" &&
                isDestination &&
                (isAccepting ? (
                  <div className="w-full flex flex-col sm:flex-row sm:items-end gap-2">
                    <div className="flex-1 space-y-1.5">
                      <Label className="text-xs font-semibold flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-teal-500" />
                        Receiving Location *
                      </Label>
                      <Select
                        value={destinationLocationId}
                        onValueChange={setDestinationLocationId}
                      >
                        <SelectTrigger className="rounded-xl h-9 text-xs bg-background">
                          <SelectValue
                            placeholder={
                              locations.length
                                ? "Select where the patient will be received"
                                : "No locations available"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {locations.map((location) => (
                            <SelectItem
                              key={location.id}
                              value={location.id}
                              className="text-xs"
                            >
                              {location.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      size="sm"
                      className="rounded-xl text-xs bg-sky-600 hover:bg-sky-700 text-white font-semibold gap-1.5"
                      disabled={
                        !destinationLocationId || updateStatusMutation.isPending
                      }
                      onClick={handleAccept}
                    >
                      <CheckCircle2 className="size-3.5" />
                      {updateStatusMutation.isPending
                        ? "Accepting..."
                        : "Confirm Acceptance"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-xl text-xs font-semibold"
                      disabled={updateStatusMutation.isPending}
                      onClick={() => {
                        setIsAccepting(false);
                        setDestinationLocationId("");
                      }}
                    >
                      Back
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button
                      size="sm"
                      className="rounded-xl text-xs bg-sky-600 hover:bg-sky-700 text-white font-semibold gap-1.5"
                      disabled={updateStatusMutation.isPending}
                      onClick={() => setIsAccepting(true)}
                    >
                      <CheckCircle2 className="size-3.5" />
                      Approve Transfer
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-xl text-xs text-rose-600 hover:bg-rose-500/10 font-semibold gap-1.5"
                      disabled={updateStatusMutation.isPending}
                      onClick={() => handleStatus("REJECTED")}
                    >
                      <XCircle className="size-3.5" />
                      Reject Transfer
                    </Button>
                  </>
                ))}

              {transfer.status === "APPROVED" && isSource && (
                <Button
                  size="sm"
                  className="rounded-xl text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold gap-1.5"
                  disabled={updateStatusMutation.isPending}
                  onClick={() => handleStatus("IN_TRANSIT")}
                >
                  <Truck className="size-3.5" />
                  Dispatch Ambulance (In-Transit)
                </Button>
              )}

              {transfer.status === "IN_TRANSIT" && isDestination && (
                <Button
                  size="sm"
                  className="rounded-xl text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-1.5"
                  disabled={updateStatusMutation.isPending}
                  onClick={() => handleStatus("COMPLETED")}
                >
                  <CheckCircle2 className="size-3.5" />
                  Mark Received & Handover Complete
                </Button>
              )}

              {!isAccepting &&
                transfer.status !== "COMPLETED" &&
                transfer.status !== "CANCELLED" &&
                isSource && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-xl text-xs text-muted-foreground hover:bg-muted font-semibold gap-1.5 ml-auto"
                    disabled={updateStatusMutation.isPending}
                    onClick={() => handleStatus("CANCELLED")}
                  >
                    <X className="size-3.5" />
                    Cancel Transfer
                  </Button>
                )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
