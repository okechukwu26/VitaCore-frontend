"use client";

import { useState } from "react";
import { DoorClosed } from "lucide-react";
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
import type { Ward } from "@/lib/api/wards-beds";

export interface RoomFormValues {
  wardId: string;
  name: string;
  roomType: string;
}

interface AddRoomModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wards: Ward[];
  isPending: boolean;
  onSubmit: (values: RoomFormValues) => void;
}

const initialForm: RoomFormValues = {
  wardId: "",
  name: "",
  roomType: "SHARED",
};

export function AddRoomModal({
  open,
  onOpenChange,
  wards,
  isPending,
  onSubmit,
}: AddRoomModalProps) {
  const [form, setForm] = useState<RoomFormValues>(initialForm);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(form);
    setForm(initialForm);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <DoorClosed className="size-5 text-primary" />
              Add Room to Ward
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Select Ward *</Label>
              <Select
                value={form.wardId}
                onValueChange={(val) => setForm({ ...form, wardId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select parent ward" />
                </SelectTrigger>
                <SelectContent>
                  {wards.map((w) => (
                    <SelectItem key={w.id} value={w.id}>
                      {w.name} ({w.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Room Name *</Label>
                <Input
                  placeholder="e.g. ROOM-01"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Room Type</Label>
                <Select
                  value={form.roomType}
                  onValueChange={(val) => setForm({ ...form, roomType: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SHARED">Shared</SelectItem>
                    <SelectItem value="PRIVATE">Private Suite</SelectItem>
                    <SelectItem value="ISOLATION">Isolation Room</SelectItem>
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
              Create Room
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
