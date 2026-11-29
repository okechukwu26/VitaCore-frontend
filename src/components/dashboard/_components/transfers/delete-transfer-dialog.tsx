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
import { useDeleteTransferMutation } from "@/hooks/mutation/transfers";
import type { PatientTransfer } from "@/lib/api/transfers";

interface DeleteTransferDialogProps {
  transfer: PatientTransfer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteTransferDialog({
  transfer,
  open,
  onOpenChange,
}: DeleteTransferDialogProps) {
  const deleteMutation = useDeleteTransferMutation();

  if (!transfer) return null;

  function handleDelete() {
    if (!transfer) return;
    deleteMutation.mutate(transfer.id, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-lg">
        <DialogHeader>
          <div className="flex size-11 items-center justify-center rounded-lg bg-destructive-subtle text-destructive mb-2">
            <Trash2 className="size-5" />
          </div>
          <DialogTitle className="text-lg font-bold text-foreground">
            Delete Transfer Record?
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Are you sure you want to permanently delete the transfer record for{" "}
            <span className="font-semibold text-foreground">
              {transfer.patientName} ({transfer.mrn})
            </span>{" "}
            to <span className="font-semibold text-foreground">{transfer.destinationFacility}</span>?
          </DialogDescription>
        </DialogHeader>

        <div className="p-3.5 rounded-lg border border-destructive bg-destructive-subtle text-xs text-destructive dark:text-destructive flex items-start gap-2.5">
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <span>
            Dispatch timeline history, transit logs, and handover notes associated with this transfer will be removed.
          </span>
        </div>

        <DialogFooter className="pt-3 border-t border-border">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="rounded-lg"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={deleteMutation.isPending}
            onClick={handleDelete}
            className="rounded-lg bg-destructive-subtle hover:bg-destructive-subtle text-destructive font-semibold"
          >
            {deleteMutation.isPending ? "Deleting..." : "Confirm Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
