"use client";

import { useState } from "react";
import { ArrowLeft, DoorClosed, BedDouble } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Ward, Room, Bed } from "@/lib/api/wards-beds";
import { WardCard } from "./WardCard";
import { RoomCard } from "./RoomCard";
import { BedCard } from "./BedCard";

interface WardsPanelProps {
  wards: Ward[];
  rooms: Room[];
  beds: Bed[];
  isLoading: boolean;
  onCheckIn: (bed: Bed) => void;
  onTransfer: (bed: Bed) => void;
  onCheckOut: (bed: Bed) => void;
  onSetAvailable: (bed: Bed) => void;
  onOpenHistory?: (bed: Bed) => void;
}

export function WardsPanel({
  wards,
  rooms,
  beds,
  isLoading,
  onCheckIn,
  onTransfer,
  onCheckOut,
  onSetAvailable,
  onOpenHistory,
}: WardsPanelProps) {
  const [selectedWard, setSelectedWard] = useState<Ward | null>(null);

  if (selectedWard) {
    const wardRooms = rooms.filter((r) => r.wardId === selectedWard.id);
    const wardBeds = beds.filter((bed) => bed.wardId === selectedWard.id);
    const directWardBeds = wardBeds.filter((bed) => !bed.roomId);
    const roomBeds = wardBeds.filter((bed) => bed.roomId);

    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 -ml-2"
          onClick={() => setSelectedWard(null)}
        >
          <ArrowLeft className="size-4" />
          Back to all wards
        </Button>

        <div>
          <h2 className="text-lg font-bold text-foreground">
            {selectedWard.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            {selectedWard.code} • {selectedWard.wardType ?? "General"} •
            Capacity {selectedWard.capacity}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <DoorClosed className="size-3.5" />
            Rooms ({wardRooms.length})
          </h3>
          {wardRooms.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              No rooms in this ward yet.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {wardRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>

        {directWardBeds.length > 0 && (
          <div className="space-y-3 rounded-2xl border border-primary/15 bg-primary/3 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <BedDouble className="size-3.5" />
            Direct ward beds ({directWardBeds.length})
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {directWardBeds.map((bed) => (
                <BedCard
                  key={bed.id}
                  bed={bed}
                  onCheckIn={onCheckIn}
                  onTransfer={onTransfer}
                  onCheckOut={onCheckOut}
                  onSetAvailable={onSetAvailable}
                  onOpenHistory={onOpenHistory}
                />
              ))}
          </div>
          </div>
        )}

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <BedDouble className="size-3.5" />
            Room beds ({roomBeds.length})
          </h3>
          {roomBeds.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              No room-based beds in this ward yet.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {roomBeds.map((bed) => (
                <BedCard
                  key={bed.id}
                  bed={bed}
                  onCheckIn={onCheckIn}
                  onTransfer={onTransfer}
                  onCheckOut={onCheckOut}
                  onSetAvailable={onSetAvailable}
                  onOpenHistory={onOpenHistory}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        Loading wards...
      </p>
    );
  }

  if (wards.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        No wards yet. Click &quot;Add Ward&quot; to create one.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {wards.map((ward) => (
        <WardCard
          key={ward.id}
          ward={ward}
          onClick={() => setSelectedWard(ward)}
        />
      ))}
    </div>
  );
}
