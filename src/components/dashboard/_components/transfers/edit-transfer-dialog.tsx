"use client";

import { useEffect, useState } from "react";
import { Edit3, Truck } from "lucide-react";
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
import { useUpdateTransferMutation } from "@/hooks/mutation/transfers";
import { useAuthStore } from "@/stores/auth-store";
import type {
  PatientTransfer,
  TransportMode,
  TransferUrgency,
} from "@/lib/api/transfers";

interface EditTransferDialogProps {
  transfer: PatientTransfer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditTransferDialog({
  transfer,
  open,
  onOpenChange,
}: EditTransferDialogProps) {
  const updateMutation = useUpdateTransferMutation(transfer?.id ?? "");
  const currentTenant = useAuthStore((state) => state.tenant);

  const [form, setForm] = useState({
    destinationFacility: "",
    transferReason: "",
    clinicalSummary: "",
    transportMode: "ALS_AMBULANCE" as TransportMode,
    urgency: "HIGH" as TransferUrgency,
    receivingDoctor: "",
    accompanyingNurse: "",
    notes: "",
  });

  useEffect(() => {
    if (transfer) {
      setForm({
        destinationFacility: transfer.destinationFacility || "",
        transferReason: transfer.transferReason || "",
        clinicalSummary: transfer.clinicalSummary || "",
        transportMode: transfer.transportMode || "ALS_AMBULANCE",
        urgency: transfer.urgency || "HIGH",
        receivingDoctor: transfer.receivingDoctor || "",
        accompanyingNurse: transfer.accompanyingNurse || "",
        notes: transfer.notes || "",
      });
    }
  }, [transfer]);

  if (!transfer) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.destinationFacility || !form.transferReason) {
      toast.error("Destination and Transfer Reason are required");
      return;
    }

    if (
      currentTenant?.name &&
      (form.destinationFacility.trim().toLowerCase() === currentTenant.name.trim().toLowerCase() ||
       form.destinationFacility.trim().toLowerCase() === currentTenant.slug?.trim().toLowerCase())
    ) {
      toast.error("Cannot transfer a patient to your own facility");
      return;
    }

    updateMutation.mutate(form, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Edit3 className="size-5 text-sky-500" />
              Edit Transfer Record
            </DialogTitle>
            <DialogDescription className="text-xs">
              Update transfer logistics and clinical indications for {transfer.patientName} ({transfer.mrn})
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Destination Facility *</Label>
              <Input
                value={form.destinationFacility}
                onChange={(e) =>
                  setForm({ ...form, destinationFacility: e.target.value })
                }
                className="rounded-xl h-9 text-xs"
                required
              />
            </div>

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
                    <SelectItem value="ALS_AMBULANCE">Advanced Life Support (ALS)</SelectItem>
                    <SelectItem value="BLS_AMBULANCE">Basic Life Support (BLS)</SelectItem>
                    <SelectItem value="CRITICAL_AIR">Air Medical Evacuation</SelectItem>
                    <SelectItem value="PRIVATE_VEHICLE">Private Vehicle Transfer</SelectItem>
                    <SelectItem value="OTHER">Other Transit</SelectItem>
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
                    <SelectItem value="EMERGENCY">Critical Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Transfer Reason *</Label>
              <Input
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
                value={form.clinicalSummary}
                onChange={(e) =>
                  setForm({ ...form, clinicalSummary: e.target.value })
                }
                rows={3}
                className="rounded-xl text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Receiving Doctor</Label>
                <Input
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
              disabled={updateMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold"
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
