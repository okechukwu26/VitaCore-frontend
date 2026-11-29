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
import { useDeletePortalAccountMutation } from "@/hooks/mutation/operations";
import type { PatientPortalAccount } from "@/interface/patient";

interface DeletePortalAccountDialogProps {
  account: PatientPortalAccount | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeletePortalAccountDialog({
  account,
  open,
  onOpenChange,
}: DeletePortalAccountDialogProps) {
  const deleteMutation = useDeletePortalAccountMutation();

  if (!account) return null;

  function handleDelete() {
    if (!account) return;
    deleteMutation.mutate(account.id, {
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
            Revoke Portal Access?
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Are you sure you want to revoke portal credentials for{" "}
            <span className="font-semibold text-foreground">
              {account.patient.firstName} {account.patient.lastName} ({account.patient.email})
            </span>
            ? The patient will no longer be able to log in to the self-service mobile or web portal.
          </DialogDescription>
        </DialogHeader>

        <div className="p-3.5 rounded-lg border border-destructive bg-destructive-subtle text-xs text-destructive dark:text-destructive flex items-start gap-2.5">
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <span>
            The underlying Master Patient Index (MPI) clinical record will remain intact, but portal authentication keys will be deleted.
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
            {deleteMutation.isPending ? "Revoking..." : "Confirm Revoke"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
