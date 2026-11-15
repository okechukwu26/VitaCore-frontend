"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Bed } from "@/lib/api/wards-beds";

interface CheckOutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bed: Bed | null;
  onConfirm: () => void;
}

export function CheckOutModal({
  open,
  onOpenChange,
  bed,
  onConfirm,
}: CheckOutModalProps) {
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onConfirm();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <LogOut className="size-5" />
              Check Out Patient from Bed {bed?.code}
            </DialogTitle>
            <DialogDescription>
              Release this bed and mark occupancy as checked out.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive">
              Confirm Check Out
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
