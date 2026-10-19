import { ArrowRightLeft, LogOut, UserCheck, CheckCircle2, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Bed } from "@/lib/api/wards-beds";

interface BedCardProps {
  bed: Bed;
  onCheckIn: (bed: Bed) => void;
  onTransfer: (bed: Bed) => void;
  onCheckOut: (bed: Bed) => void;
  onSetAvailable: (bed: Bed) => void;
  onOpenHistory?: (bed: Bed) => void;
}

export function BedCard({
  bed,
  onCheckIn,
  onTransfer,
  onCheckOut,
  onSetAvailable,
  onOpenHistory,
}: BedCardProps) {
  const isAvailable = bed.status === "AVAILABLE";
  const isOccupied = bed.status === "OCCUPIED";
  const isMaintenance = bed.status === "MAINTENANCE";
  const occupant = bed.occupancies?.[0]?.patient;

  return (
    <Card
      className={`glass-card transition-all duration-200 hover:shadow-md border-l-4 ${
        isAvailable
          ? "border-l-emerald-500 hover:border-emerald-500/80 bg-card/70"
          : isOccupied
            ? "border-l-rose-500 hover:border-rose-500/80 bg-rose-500/5"
            : isMaintenance
              ? "border-l-amber-500 hover:border-amber-500/80 bg-amber-500/5"
              : "border-l-purple-500 hover:border-purple-500/80 bg-card/70"
      }`}
    >
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <span className="font-mono text-sm font-bold text-foreground">
              {bed.code}
            </span>
            <p className="text-[11px] text-muted-foreground">
              {bed.ward?.name || bed.room?.ward?.name || "Ward"} •{" "}
              {bed.room?.code || "Direct ward bed"}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {onOpenHistory && (
              <Button
                variant="ghost"
                size="sm"
                className="size-6 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                onClick={() => onOpenHistory(bed)}
                title="View bed stay history"
              >
                <History className="size-3.5" />
              </Button>
            )}

            <Badge
              variant="outline"
              className={`text-[9px] px-1.5 font-bold uppercase ${
                isAvailable
                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                  : isOccupied
                    ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                    : isMaintenance
                      ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                      : "bg-purple-500/10 text-purple-600 border-purple-500/30"
              }`}
            >
              {bed.status}
            </Badge>
          </div>
        </div>

        <div className="rounded-lg bg-muted/40 p-2.5 text-xs min-h-[52px] flex flex-col justify-center">
          {isOccupied ? (
            <div>
              <p className="font-semibold text-foreground truncate">
                {occupant
                  ? `${occupant.firstName} ${occupant.lastName}`
                  : "Occupied by Inpatient"}
              </p>
              <p className="text-[10px] text-muted-foreground font-mono">
                {occupant?.medicalRecordNo || "MRN-ACTIVE"}
              </p>
            </div>
          ) : isAvailable ? (
            <p className="text-muted-foreground text-[11px] italic">
              Ready for patient check-in
            </p>
          ) : (
            <p className="text-muted-foreground text-[11px] italic">
              Under routine maintenance / sanitation
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          {isAvailable && (
            <Button
              size="sm"
              className="w-full h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
              onClick={() => onCheckIn(bed)}
            >
              <UserCheck className="size-3" />
              Check In
            </Button>
          )}

          {isOccupied && (
            <>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 h-7 text-[11px] px-1 gap-1"
                onClick={() => onTransfer(bed)}
              >
                <ArrowRightLeft className="size-3" />
                Transfer
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 h-7 text-[11px] px-1 gap-1 border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
                onClick={() => onCheckOut(bed)}
              >
                <LogOut className="size-3" />
                Check Out
              </Button>
            </>
          )}

          {isMaintenance && (
            <Button
              size="sm"
              variant="outline"
              className="w-full h-7 text-xs gap-1"
              onClick={() => onSetAvailable(bed)}
            >
              <CheckCircle2 className="size-3 text-emerald-600" />
              Set Available
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
