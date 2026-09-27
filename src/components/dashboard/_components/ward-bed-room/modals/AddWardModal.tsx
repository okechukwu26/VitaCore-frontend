"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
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

interface Location {
  id: string;
  name: string;
}

export interface WardFormValues {
  name: string;
  locationId: string;
  wardType: string;
  capacity: number;
}

interface AddWardModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locations: Location[];
  isLocationsLoading: boolean;
  isPending: boolean;
  onSubmit: (values: WardFormValues) => void;
}

const initialForm: WardFormValues = {
  name: "",
  locationId: "",
  wardType: "GENERAL",
  capacity: 20,
};

export function AddWardModal({
  open,
  onOpenChange,
  locations,
  isLocationsLoading,
  isPending,
  onSubmit,
}: AddWardModalProps) {
  const [form, setForm] = useState<WardFormValues>(initialForm);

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
              <Building2 className="size-5 text-primary" />
              Add Ward
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Ward Name *</Label>
              <Input
                placeholder="e.g. Female Surgical Ward"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Location *</Label>
                <Select
                  value={form.locationId}
                  onValueChange={(val) => setForm({ ...form, locationId: val })}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        isLocationsLoading
                          ? "Loading locations..."
                          : "Select location"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        {loc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Ward Type</Label>
                <Select
                  value={form.wardType}
                  onValueChange={(val) => setForm({ ...form, wardType: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GENERAL">General</SelectItem>
                    <SelectItem value="ICU">ICU</SelectItem>
                    <SelectItem value="SURGICAL">Surgical</SelectItem>
                    <SelectItem value="PEDIATRIC">Pediatric</SelectItem>
                    <SelectItem value="MATERNITY">Maternity</SelectItem>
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
              Create Ward
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
