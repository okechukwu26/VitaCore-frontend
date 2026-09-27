"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Room } from "@/lib/api/wards-beds";
import { RoomCard } from "./RoomCard";

interface RoomsPanelProps {
  rooms: Room[];
  isLoading: boolean;
}

export function RoomsPanel({ rooms, isLoading }: RoomsPanelProps) {
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(rooms.length / pageSize));
  const visibleRooms = rooms.slice((page - 1) * pageSize, page * pageSize);
  if (isLoading) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        Loading rooms...
      </p>
    );
  }

  if (rooms.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        No rooms yet. Click &quot;Add Room&quot; to create one.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {visibleRooms.map((room) => (
        <RoomCard key={room.id} room={room} />
      ))}
      {totalPages > 1 && (
        <div className="col-span-full mt-2 flex items-center justify-between border-t border-border/60 pt-4">
          <p className="text-xs text-muted-foreground">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>Previous</Button>
            <Button size="sm" variant="outline" disabled={page === totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
