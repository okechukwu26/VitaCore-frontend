import { DoorClosed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Room } from "@/lib/api/wards-beds";

interface RoomCardProps {
  room: Room;
}

export function RoomCard({ room }: RoomCardProps) {
  return (
    <Card className="glass-card border-border/60 bg-card/60">
      <CardContent className="p-4 space-y-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600">
          <DoorClosed className="size-4" />
        </div>
        <div>
          <p className="font-semibold text-sm text-foreground">
            {room.name || room.code}
          </p>
          <p className="text-[11px] text-muted-foreground font-mono">
            {room.code} • {room.ward?.name ?? "Ward"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-[9px] px-1.5 font-bold uppercase"
          >
            {room.roomType ?? "Shared"}
          </Badge>
          <span className="text-[10px] text-muted-foreground">
            {room.beds?.length ?? 0} bed{room.beds?.length === 1 ? "" : "s"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
