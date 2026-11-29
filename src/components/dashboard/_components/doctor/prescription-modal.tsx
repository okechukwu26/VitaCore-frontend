"use client";

import { useState } from "react";
import {
  Pill,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreatePrescriptionMutation } from "@/hooks/mutation/prescription";

interface PrescriptionItemForm {
  id: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  durationDays: number;
  quantity: number;
  instructions: string;
}

const COMMON_DRUGS = [
  { name: "Amoxicillin", dosage: "500mg", frequency: "TID (3x daily)", duration: 7, instructions: "Take with food" },
  { name: "Paracetamol", dosage: "1000mg", frequency: "TID (3x daily)", duration: 5, instructions: "Take after meals for pain/fever" },
  { name: "Ibuprofen", dosage: "400mg", frequency: "TID (3x daily)", duration: 5, instructions: "Take with food to protect stomach" },
  { name: "Omeprazole", dosage: "20mg", frequency: "OD (Once daily)", duration: 14, instructions: "Take 30 mins before breakfast" },
  { name: "Ciprofloxacin", dosage: "500mg", frequency: "BID (2x daily)", duration: 7, instructions: "Drink plenty of water" },
  { name: "Metformin", dosage: "500mg", frequency: "BID (2x daily)", duration: 30, instructions: "Take with main meals" },
  { name: "Amlodipine", dosage: "5mg", frequency: "OD (Once daily)", duration: 30, instructions: "Take every morning" },
  { name: "Artemether/Lumefantrine", dosage: "80/480mg", frequency: "BID (2x daily)", duration: 3, instructions: "Take with fatty food or milk" },
  { name: "Cetirizine", dosage: "10mg", frequency: "OD (Once daily)", duration: 7, instructions: "Take at bedtime" },
  { name: "Azithromycin", dosage: "500mg", frequency: "OD (Once daily)", duration: 3, instructions: "Take 1 hour before or 2 hours after meals" },
];

const FREQUENCY_OPTIONS = [
  { value: "OD (Once daily)", label: "Once daily (OD)", multiplier: 1 },
  { value: "BID (Twice daily)", label: "Twice daily (BID)", multiplier: 2 },
  { value: "TID (3x daily)", label: "Three times daily (TID)", multiplier: 3 },
  { value: "QID (4x daily)", label: "Four times daily (QID)", multiplier: 4 },
  { value: "PRN (As needed)", label: "As needed (PRN)", multiplier: 1 },
  { value: "STAT (Immediate single dose)", label: "Immediate dose (STAT)", multiplier: 1 },
];

interface PrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  encounterId?: string;
  patientName?: string;
  patientMrn?: string;
  onPrescriptionCreated?: () => void;
}

export function PrescriptionModal({
  isOpen,
  onClose,
  encounterId,
  patientName,
  patientMrn,
  onPrescriptionCreated,
}: PrescriptionModalProps) {
  const [items, setItems] = useState<PrescriptionItemForm[]>([
    {
      id: "item-1",
      medicationName: "",
      dosage: "500mg",
      frequency: "TID (3x daily)",
      durationDays: 5,
      quantity: 15,
      instructions: "Take after meals",
    },
  ]);
  const [generalNotes, setGeneralNotes] = useState("");

  const createPrescriptionMutation = useCreatePrescriptionMutation();

  function handleAddItem() {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        medicationName: "",
        dosage: "500mg",
        frequency: "BID (Twice daily)",
        durationDays: 5,
        quantity: 10,
        instructions: "Take after meals",
      },
    ]);
  }

  function handleRemoveItem(id: string) {
    if (items.length <= 1) {
      toast.warning("A prescription must have at least one medication");
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleUpdateItem(id: string, field: keyof PrescriptionItemForm, value: any) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: value };
        if (field === "frequency" || field === "durationDays") {
          const freqOption = FREQUENCY_OPTIONS.find((f) => f.value === (field === "frequency" ? value : item.frequency));
          const multiplier = freqOption?.multiplier || 2;
          const days = field === "durationDays" ? Number(value) : item.durationDays;
          if (days > 0) {
            updated.quantity = days * multiplier;
          }
        }
        return updated;
      })
    );
  }

  function handleSelectDrugChip(drug: typeof COMMON_DRUGS[0], targetId?: string) {
    const idToUpdate = targetId || items[items.length - 1]?.id;
    if (!idToUpdate) return;
    const multiplier = FREQUENCY_OPTIONS.find((f) => f.value === drug.frequency)?.multiplier || 2;
    handleUpdateItem(idToUpdate, "medicationName", drug.name);
    handleUpdateItem(idToUpdate, "dosage", drug.dosage);
    handleUpdateItem(idToUpdate, "frequency", drug.frequency);
    handleUpdateItem(idToUpdate, "durationDays", drug.duration);
    handleUpdateItem(idToUpdate, "quantity", drug.duration * multiplier);
    handleUpdateItem(idToUpdate, "instructions", drug.instructions);
  }

  function handleSubmit() {
    if (!encounterId) {
      toast.error("An active encounter ID is required to issue an e-prescription");
      return;
    }

    const invalidItem = items.find((i) => !i.medicationName.trim());
    if (invalidItem) {
      toast.error("Please provide a medication name for all prescribed items");
      return;
    }

    createPrescriptionMutation.mutate(
      {
        encounterId,
        notes: generalNotes.trim() || undefined,
        items: items.map((i) => ({
          medicationName: i.medicationName.trim(),
          dosage: i.dosage.trim() || undefined,
          frequency: i.frequency.trim() || undefined,
          durationDays: Number(i.durationDays) || 5,
          quantity: Number(i.quantity) || 10,
          instructions: i.instructions.trim() || undefined,
        })),
      },
      {
        onSuccess: () => {
          onClose();
          onPrescriptionCreated?.();
        },
      }
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-3xl max-w-3xl w-[96vw] max-h-[92vh] flex flex-col p-0 overflow-hidden rounded-lg border border-border shadow-lg bg-card">
        {/* Header */}
        <DialogHeader className="bg-primary border-b border-border p-4 sm:p-5 shrink-0 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-info-subtle text-info dark:text-info">
                <Pill className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                  <span>e-Prescription Order</span>
                  <Badge variant="outline" className="border-violet-500/40 bg-info-subtle text-info dark:text-info text-xs">
                    Direct Pharmacy Route
                  </Badge>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Prescribe verified medications to {patientName || "Patient"} {patientMrn ? `(MRN: ${patientMrn})` : ""}
                </DialogDescription>
              </div>
            </div>
            {encounterId && (
              <Badge variant="secondary" className="font-mono text-xs self-start sm:self-center">
                Enc #{encounterId.slice(0, 8)}
              </Badge>
            )}
          </div>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Quick Drug Selection Chips */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="size-3 text-warning" />
              Common Formulary Quick Selection
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_DRUGS.map((drug) => (
                <button
                  key={drug.name}
                  type="button"
                  onClick={() => handleSelectDrugChip(drug)}
                  className="rounded-lg border border-border bg-background hover:bg-info-subtle hover:border-violet-500/40 px-2.5 py-1 text-xs font-medium text-foreground transition-all hover:scale-[1.02] active:scale-95"
                >
                  <span className="font-semibold text-primary">{drug.name}</span>{" "}
                  <span className="text-muted-foreground text-xs">({drug.dosage})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prescribed Items List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-foreground uppercase tracking-wider">
                Medication List ({items.length})
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddItem}
                className="h-8 text-xs rounded-lg font-semibold border-dashed border-violet-500/50 text-info dark:text-info hover:bg-info-subtle gap-1.5"
              >
                <Plus className="size-3.5" />
                Add Medication
              </Button>
            </div>

            {items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-lg border border-border bg-background p-3.5 sm:p-4 space-y-3 relative group transition-all hover:border-violet-500/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-info-subtle text-info dark:text-info text-xs font-bold">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-foreground">
                      {item.medicationName || "New Medication"}
                    </span>
                  </div>

                  {items.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveItem(item.id)}
                      className="size-7 text-muted-foreground hover:text-destructive rounded-lg"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Medication Name */}
                  <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      Medication Name & Strength *
                    </Label>
                    <Input
                      placeholder="e.g. Amoxicillin 500mg capsules"
                      value={item.medicationName}
                      onChange={(e) => handleUpdateItem(item.id, "medicationName", e.target.value)}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Dosage */}
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      Dosage
                    </Label>
                    <Input
                      placeholder="e.g. 500mg, 1 tab"
                      value={item.dosage}
                      onChange={(e) => handleUpdateItem(item.id, "dosage", e.target.value)}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Frequency */}
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      Frequency
                    </Label>
                    <Select
                      value={item.frequency}
                      onValueChange={(val) => handleUpdateItem(item.id, "frequency", val)}
                    >
                      <SelectTrigger className="h-9 text-xs rounded-lg">
                        <SelectValue placeholder="Frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        {FREQUENCY_OPTIONS.map((f) => (
                          <SelectItem key={f.value} value={f.value} className="text-xs">
                            {f.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Duration (Days) */}
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      Duration (Days)
                    </Label>
                    <Input
                      type="number"
                      min={1}
                      max={90}
                      value={item.durationDays}
                      onChange={(e) => handleUpdateItem(item.id, "durationDays", Number(e.target.value))}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Quantity */}
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      Total Quantity
                    </Label>
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => handleUpdateItem(item.id, "quantity", Number(e.target.value))}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>

                  {/* Instructions */}
                  <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs font-semibold text-muted-foreground">
                      Patient Usage Instructions
                    </Label>
                    <Input
                      placeholder="e.g. Take after meals with plenty of water"
                      value={item.instructions}
                      onChange={(e) => handleUpdateItem(item.id, "instructions", e.target.value)}
                      className="h-9 text-xs rounded-lg"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pharmacist & Clinical Notes */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">
              Clinical Notes to Pharmacist (Optional)
            </Label>
            <Textarea
              rows={2}
              placeholder="e.g. Patient has mild renal impairment. Generic substitution permitted."
              value={generalNotes}
              onChange={(e) => setGeneralNotes(e.target.value)}
              className="text-xs rounded-lg"
            />
          </div>
        </div>

        {/* Footer */}
        <DialogFooter className="border-t border-border p-4 bg-muted/20 flex flex-row items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-muted-foreground hidden sm:block">
            Prescription will immediately appear on the Pharmacy Dispense Queue
          </p>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs rounded-lg"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={createPrescriptionMutation.isPending}
              onClick={handleSubmit}
              className="bg-primary text-primary-foreground font-semibold text-xs rounded-lg gap-1.5"
            >
              <CheckCircle2 className="size-3.5" />
              <span>
                {createPrescriptionMutation.isPending
                  ? "Dispatching..."
                  : "Dispatch to Pharmacy"}
              </span>
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
