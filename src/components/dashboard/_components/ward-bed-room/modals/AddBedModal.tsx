"use client";

import { useState } from "react";
import { BedDouble } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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
import type { Room, Ward } from "@/lib/api/wards-beds";

export interface BedFormValues {
  wardId: string;
  roomId?: string;
  name: string;
  bedType: string;
}

interface AddBedModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wards: Ward[];
  rooms: Room[];
  isPending: boolean;
  onSubmit: (values: BedFormValues) => void;
}

const initialForm: BedFormValues = {
  wardId: "",
  roomId: undefined,
  name: "",
  bedType: "STANDARD",
};

export function AddBedModal({
  open,
  onOpenChange,
  wards,
  rooms,
  isPending,
  onSubmit,
}: AddBedModalProps) {
  const [form, setForm] = useState<BedFormValues>(initialForm);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(form);
    setForm(initialForm);
  }

  const wardRooms = rooms.filter((room) => room.wardId === form.wardId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BedDouble className="size-5 text-primary" />
              Add Bed
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Select Ward *</Label>
              <Select
                value={form.wardId}
                onValueChange={(wardId) =>
                  setForm({ ...form, wardId, roomId: undefined })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose ward" />
                </SelectTrigger>
                <SelectContent>
                  {wards.map((ward) => (
                    <SelectItem key={ward.id} value={ward.id}>
                      {ward.name} ({ward.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Room (optional)</Label>
              <Select
                value={form.roomId || "WARD_DIRECT"}
                onValueChange={(roomId) =>
                  setForm({
                    ...form,
                    roomId: roomId === "WARD_DIRECT" ? undefined : roomId,
                  })
                }
                disabled={!form.wardId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Bed belongs directly to the ward" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WARD_DIRECT">No room — direct ward bed</SelectItem>
                  {wardRooms.map((room) => (
                    <SelectItem key={room.id} value={room.id}>
                      {room.name || room.code} ({room.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">
                Choose a room only when this ward uses rooms.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Bed Name *</Label>
                <Input
                  placeholder="e.g. BED-01"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Bed Type</Label>
                <Select
                  value={form.bedType}
                  onValueChange={(val) => setForm({ ...form, bedType: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STANDARD">Standard</SelectItem>
                    <SelectItem value="ELECTRIC">Electric ICU</SelectItem>
                    <SelectItem value="PEDIATRIC">Pediatric Crib</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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
              Create Bed
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
