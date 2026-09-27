"use client";

import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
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
import { Textarea } from "@/components/ui/textarea";
import { usePatientsQuery } from "@/hooks/query/patient";
import { useAcceptedTenantConnectionsQuery } from "@/hooks/query/transfers";
import { useCreateTransferMutation } from "@/hooks/mutation/transfers";
import { useAuthStore } from "@/stores/auth-store";
import type { TransportMode, TransferUrgency } from "@/lib/api/transfers";

interface InitiateTransferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initiatedPartner?: { partnerId: string; partnerName: string } | null;
}

export function InitiateTransferDialog({
  open,
  onOpenChange,
  initiatedPartner,
}: InitiateTransferDialogProps) {
  const { data: patients = [] } = usePatientsQuery();
  const { data: connectedPartners = [] } = useAcceptedTenantConnectionsQuery();
  const createMutation = useCreateTransferMutation();
  const currentTenant = useAuthStore((state) => state.tenant);
  const currentTenantId = currentTenant?.id;

  const partnerId = initiatedPartner?.partnerId;
  const partnerName = initiatedPartner?.partnerName;
  const isPartnerLocked = !!partnerId && partnerId !== currentTenantId;

  // Available partner facilities excluding current tenant
  const availablePartners = connectedPartners
    .map((c) => {
      const partnerTenant =
        c.requesterTenantId === currentTenantId
          ? c.receiverTenant
          : c.requesterTenant;
      return {
        connectionId: c.id,
        partner: partnerTenant,
      };
    })
    .filter(
      (item) =>
        item.partner &&
        item.partner.id &&
        item.partner.id !== currentTenantId,
    );

  // Connection row that links me to the locked partner
  const lockedConnection = partnerId
    ? availablePartners.find((p) => p.partner.id === partnerId)
    : undefined;

  const [destinationType, setDestinationType] = useState<
    "network" | "external"
  >("network");

  const [form, setForm] = useState({
    patientId: "",
    patientName: "",
    mrn: "",
    gender: "FEMALE",
    dateOfBirth: "",
    bloodGroup: "O+",
    destinationTenantId: "",
    tenantConnectionId: "",
    destinationFacility: "",
    transferReason: "",
    clinicalSummary: "",
    transportMode: "ALS_AMBULANCE" as TransportMode,
    urgency: "HIGH" as TransferUrgency,
    receivingDoctor: "",
    accompanyingNurse: "",
  });

  // Populate destination from the initiated partner whenever the dialog opens
  // (also re-applies after reset() and once connections finish loading).
  useEffect(() => {
    if (!open) return;
    if (partnerId && partnerId !== currentTenantId) {
      setDestinationType("network");
      setForm((prev) => ({
        ...prev,
        destinationTenantId: partnerId,
        destinationFacility: partnerName ?? "",
        tenantConnectionId: lockedConnection?.connectionId ?? "",
      }));
    }
  }, [open, partnerId, partnerName, lockedConnection?.connectionId, currentTenantId]);

  function reset() {
    setForm({
      patientId: "",
      patientName: "",
      mrn: "",
      gender: "FEMALE",
      dateOfBirth: "",
      bloodGroup: "O+",
      destinationTenantId: "",
      tenantConnectionId: "",
      destinationFacility: "",
      transferReason: "",
      clinicalSummary: "",
      transportMode: "ALS_AMBULANCE",
      urgency: "HIGH",
      receivingDoctor: "",
      accompanyingNurse: "",
    });
  }

  function handlePatientSelect(patientId: string) {
    const pat = patients.find((p) => p.id === patientId);
    if (pat) {
      setForm((prev) => ({
        ...prev,
        patientId: pat.id,
        patientName: `${pat.firstName} ${pat.lastName}`,
        mrn: pat.medicalRecordNo,
        gender: pat.gender || "FEMALE",
        dateOfBirth: pat.dateOfBirth || "",
        bloodGroup: pat.bloodGroup || "O+",
      }));
    }
  }

  function handlePartnerSelect(connId: string) {
    const item = availablePartners.find((p) => p.connectionId === connId);
    if (item && item.partner) {
      setForm((prev) => ({
        ...prev,
        tenantConnectionId: item.connectionId,
        destinationTenantId: item.partner.id,
        destinationFacility: item.partner.name,
      }));
    }
  }

  function switchDestinationType(type: "network" | "external") {
    if (isPartnerLocked) return;
    setDestinationType(type);
    setForm((prev) => ({
      ...prev,
      destinationFacility: "",
      destinationTenantId: "",
      tenantConnectionId: "",
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !form.patientId ||
      !form.destinationFacility ||
      !form.transferReason
    ) {
      toast.error(
        "Please select a registered patient, destination, and transfer reason",
      );
      return;
    }

    if (
      destinationType === "network" &&
      form.destinationTenantId &&
      form.destinationTenantId === currentTenantId
    ) {
      toast.error("Cannot transfer a patient to your own facility");
      return;
    }

    if (
      destinationType === "external" &&
      currentTenant?.name &&
      form.destinationFacility.trim().toLowerCase() === currentTenant.name.trim().toLowerCase()
    ) {
      toast.error("Cannot transfer a patient to your own facility");
      return;
    }

    createMutation.mutate(
      {
        ...form,
        destinationTenantId: form.destinationTenantId || undefined,
        tenantConnectionId: form.tenantConnectionId || undefined,
        patientId: form.patientId || undefined,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          reset();
        },
      },
    );
  }

  const toggleClass = (active: boolean) =>
    `px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
      active ? "bg-primary text-white" : "bg-muted text-muted-foreground"
    }`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Truck className="size-5 text-sky-500" />
              Initiate Inter-Facility Transfer
            </DialogTitle>
            <DialogDescription className="text-xs">
              Dispatch patient to a connected network partner hospital or
              external referral center.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Patient Selection */}
            <div className="space-y-1.5">
              <Label className="text-xs">Select Patient *</Label>
              <Select
                value={form.patientId}
                onValueChange={handlePatientSelect}
              >
                <SelectTrigger className="rounded-xl h-9 text-xs">
                  <SelectValue placeholder="Choose registered patient or enter manually" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {patients.map((p) => (
                    <SelectItem key={p.id} value={p.id} className="text-xs">
                      {p.firstName} {p.lastName} ({p.medicalRecordNo})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Destination Hospital Selection */}
            <div className="space-y-2 pt-2 border-t border-border/50">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold">
                  Destination Facility *
                </Label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPartnerLocked}
                    onClick={() => switchDestinationType("network")}
                    className={toggleClass(destinationType === "network")}
                  >
                    Connected Network Partner
                  </button>
                  <button
                    type="button"
                    disabled={isPartnerLocked}
                    onClick={() => switchDestinationType("external")}
                    className={toggleClass(destinationType === "external")}
                  >
                    External Hospital
                  </button>
                </div>
              </div>

              {isPartnerLocked ? (
                <Select disabled value={lockedConnection?.connectionId ?? partnerId}>
                  <SelectTrigger className="rounded-xl h-9 text-xs">
                    <SelectValue placeholder="Select connected hospital" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem
                      value={lockedConnection?.connectionId ?? partnerId!}
                      className="text-xs"
                    >
                      {partnerName}
                    </SelectItem>
                  </SelectContent>
                </Select>
              ) : destinationType === "network" ? (
                availablePartners.length === 0 ? (
                  <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
                    <span>
                      No connected partner hospitals. Connect a facility under
                      the "Connected Facilities" tab or select External
                      Hospital.
                    </span>
                  </div>
                ) : (
                  <Select
                    value={form.tenantConnectionId}
                    onValueChange={handlePartnerSelect}
                  >
                    <SelectTrigger className="rounded-xl h-9 text-xs">
                      <SelectValue placeholder="Select connected hospital" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {availablePartners.map(({ connectionId, partner }) => (
                        <SelectItem
                          key={connectionId}
                          value={connectionId}
                          className="text-xs"
                        >
                          {partner.name} ({partner.slug})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )
              ) : (
                <Input
                  placeholder="e.g. Lagos University Teaching Hospital (LUTH)"
                  value={form.destinationFacility}
                  onChange={(e) =>
                    setForm({ ...form, destinationFacility: e.target.value })
                  }
                  className="rounded-xl h-9 text-xs"
                />
              )}
            </div>

            {/* Transport Mode & Urgency */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Transport Mode</Label>
                <Select
                  value={form.transportMode}
                  onValueChange={(val) =>
                    setForm({ ...form, transportMode: val as TransportMode })
                  }
                >
                  <SelectTrigger className="rounded-xl h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="ALS_AMBULANCE">
                      Advanced Life Support (ALS)
                    </SelectItem>
                    <SelectItem value="BLS_AMBULANCE">
                      Basic Life Support (BLS)
                    </SelectItem>
                    <SelectItem value="CRITICAL_AIR">
                      Air Medical Evacuation
                    </SelectItem>
                    <SelectItem value="PRIVATE_VEHICLE">
                      Private Vehicle Transfer
                    </SelectItem>
                    <SelectItem value="OTHER">
                      Other Specialized Transit
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Urgency Priority</Label>
                <Select
                  value={form.urgency}
                  onValueChange={(val) =>
                    setForm({ ...form, urgency: val as TransferUrgency })
                  }
                >
                  <SelectTrigger className="rounded-xl h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="LOW">Routine / Low</SelectItem>
                    <SelectItem value="MEDIUM">Moderate Priority</SelectItem>
                    <SelectItem value="HIGH">High Priority</SelectItem>
                    <SelectItem value="EMERGENCY">
                      Critical Emergency
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Transfer Reason & Clinical Summary */}
            <div className="space-y-1.5">
              <Label className="text-xs">Clinical Indication / Reason *</Label>
              <Input
                placeholder="e.g. ICU bed requirement, Neurosurgical intervention, Specialized diagnostics"
                value={form.transferReason}
                onChange={(e) =>
                  setForm({ ...form, transferReason: e.target.value })
                }
                className="rounded-xl h-9 text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Clinical Handover Summary</Label>
              <Textarea
                placeholder="Key vitals, ongoing infusions, intubation status, emergency medications given..."
                value={form.clinicalSummary}
                onChange={(e) =>
                  setForm({ ...form, clinicalSummary: e.target.value })
                }
                rows={3}
                className="rounded-xl text-xs"
              />
            </div>

            {/* Care Team */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Receiving Doctor</Label>
                <Input
                  placeholder="e.g. Dr. A. B. Cole"
                  value={form.receivingDoctor}
                  onChange={(e) =>
                    setForm({ ...form, receivingDoctor: e.target.value })
                  }
                  className="rounded-xl h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Accompanying Nurse</Label>
                <Input
                  placeholder="e.g. Nurse Chioma"
                  value={form.accompanyingNurse}
                  onChange={(e) =>
                    setForm({ ...form, accompanyingNurse: e.target.value })
                  }
                  className="rounded-xl h-9 text-xs"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-border/60">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={createMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold"
            >
              {createMutation.isPending
                ? "Dispatching..."
                : "Dispatch Transfer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
