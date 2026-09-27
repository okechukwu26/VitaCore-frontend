"use client";

import { useState } from "react";
import { ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Bed } from "@/lib/api/wards-beds";

interface TransferModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bed: Bed | null;
  availableBeds: Bed[];
  isPending: boolean;
  onSubmit: (targetBedId: string) => void;
}

export function TransferModal({
  open,
  onOpenChange,
  bed,
  availableBeds,
  isPending,
  onSubmit,
}: TransferModalProps) {
  const [targetBedId, setTargetBedId] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(targetBedId);
    setTargetBedId("");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <ArrowRightLeft className="size-5" />
              Transfer Patient from {bed?.code}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Destination Available Bed *</Label>
              <Select value={targetBedId} onValueChange={setTargetBedId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose destination bed" />
                </SelectTrigger>
                <SelectContent>
                  {availableBeds
                    .filter((b) => b.id !== bed?.id)
                    .map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.code} ({b.room?.ward?.name || "General Ward"})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              Execute Transfer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
