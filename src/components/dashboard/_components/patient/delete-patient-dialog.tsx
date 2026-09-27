"use client";

import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDeletePatientMutation } from "@/hooks/mutation/patient";
import type { PatientRecord } from "@/lib/api/patient";
import { getFullName } from "./util";

interface DeletePatientDialogProps {
  patient: PatientRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeletePatientDialog({
  patient,
  open,
  onOpenChange,
}: DeletePatientDialogProps) {
  const deleteMutation = useDeletePatientMutation();

  if (!patient) return null;

  function handleDelete() {
    if (!patient) return;
    deleteMutation.mutate(patient.id, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <div className="flex size-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 mb-2">
            <Trash2 className="size-5" />
          </div>
          <DialogTitle className="text-lg font-bold text-foreground">
            Delete Patient Record?
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Are you sure you want to permanently remove the medical record for{" "}
            <span className="font-semibold text-foreground">
              {getFullName(patient)} ({patient.medicalRecordNo})
            </span>
            ? This action cannot be undone and will revoke associated portal access.
          </DialogDescription>
        </DialogHeader>

        <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <span>
            Clinical history, vitals, prescriptions, and historical transfers linked to this MRN will be permanently archived.
          </span>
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
            type="button"
            variant="destructive"
            size="sm"
            disabled={deleteMutation.isPending}
            onClick={handleDelete}
            className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold"
          >
            {deleteMutation.isPending ? "Deleting..." : "Confirm Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
