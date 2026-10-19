"use client";

import { useState } from "react";
import {
  Calendar,
  Clock,
  User,
  History,
  Building2,
  DoorClosed,
  BedDouble,
  ArrowRightLeft,
  CheckCircle2,
  FileText,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useBedHistoryQuery } from "@/hooks/query/bed-occupancy";
import type { Bed } from "@/lib/api/wards-beds";

interface BedHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bed: Bed | null;
}

function formatDuration(checkIn: string, checkOut?: string | null): string {
  const start = new Date(checkIn).getTime();
  const end = checkOut ? new Date(checkOut).getTime() : Date.now();
  const diffMs = Math.max(0, end - start);

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;

  if (days === 0 && hours === 0) {
    const mins = Math.floor(diffMs / (1000 * 60));
    return `${mins}m`;
  }
  if (days === 0) {
    return `${hours}h`;
  }
  return `${days}d ${remainingHours}h`;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function BedHistoryModal({
  open,
  onOpenChange,
  bed,
}: BedHistoryModalProps) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useBedHistoryQuery(
    bed?.id ?? "",
    page,
    15,
    { enabled: open && Boolean(bed?.id) }
  );

  const historyList = data?.history?.result ?? [];
  const total = data?.history?.total ?? 0;
  const totalPages = data?.history?.totalPages ?? 1;

  const wardName =
    bed?.ward?.name || bed?.room?.ward?.name || "Direct ward";
  const locationName =
    (bed?.ward as any)?.location?.name ||
    (bed?.room?.ward as any)?.location?.name ||
    "Main Facility";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden bg-card border-border/70 shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-border/50 bg-muted/20">
          <div className="flex items-start justify-between gap-3">
            <div>
              <DialogTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
                <History className="size-5 text-primary" />
                Bed Occupancy History: <span className="font-mono text-primary">{bed?.code}</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-1 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 font-medium text-foreground/80">
                  <Building2 className="size-3 text-muted-foreground" />
                  {locationName}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <DoorClosed className="size-3 text-muted-foreground" />
                  {wardName} {bed?.room?.code ? `(${bed.room.code})` : ""}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <BedDouble className="size-3 text-muted-foreground" />
                  {bed?.bedType || "Standard bed"}
                </span>
              </DialogDescription>
            </div>

            {bed && (
              <Badge
                variant="outline"
                className={`text-[10px] uppercase font-bold px-2 py-0.5 ${
                  bed.status === "AVAILABLE"
                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                    : bed.status === "OCCUPIED"
                    ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                    : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                }`}
              >
                {bed.status}
              </Badge>
            )}
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 p-6">
          {isLoading ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              Loading bed occupancy history...
            </div>
          ) : historyList.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <History className="size-10 text-muted-foreground/30 mx-auto" />
              <p className="text-sm font-semibold text-foreground">
                No patient occupancy records found
              </p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                This bed has not had any check-in or stay records recorded yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Past & Active Patient Stays ({total})
              </p>

              <div className="space-y-3">
                {historyList.map((stay) => {
                  const isOccupied = stay.status === "OCCUPIED";
                  const isCheckedOut = stay.status === "CHECKED_OUT";
                  const isTransferred = stay.status === "TRANSFERRED";
                  const duration = formatDuration(
                    stay.checkInAt || stay.checkInDate || "",
                    stay.checkOutAt || stay.checkOutDate
                  );

                  return (
                    <div
                      key={stay.id}
                      className="rounded-xl border border-border/60 bg-muted/20 p-4 transition-all hover:bg-muted/40 hover:border-border space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                            <User className="size-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-foreground">
                              {stay.patient
                                ? `${stay.patient.firstName} ${stay.patient.lastName}`
                                : "Patient record"}
                            </p>
                            <p className="text-xs font-mono text-muted-foreground">
                              MRN: {stay.patient?.medicalRecordNo || "N/A"}
                              {stay.patient?.gender ? ` • ${stay.patient.gender}` : ""}
                            </p>
                          </div>
                        </div>

                        <Badge
                          variant="outline"
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                            isOccupied
                              ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                              : isCheckedOut
                              ? "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30"
                              : isTransferred
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {isOccupied
                            ? "Active Stay"
                            : isCheckedOut
                            ? "Checked Out"
                            : isTransferred
                            ? "Transferred"
                            : stay.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs rounded-lg bg-background/50 p-2.5 border border-border/40">
                        <div>
                          <p className="text-[10px] uppercase font-bold text-muted-foreground/70">
                            Check-in
                          </p>
                          <p className="font-medium text-foreground truncate">
                            {formatDate(stay.checkInAt || stay.checkInDate)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-bold text-muted-foreground/70">
                            Check-out
                          </p>
                          <p className="font-medium text-foreground truncate">
                            {isOccupied
                              ? "Currently in bed"
                              : formatDate(stay.checkOutAt || stay.checkOutDate)}
                          </p>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <p className="text-[10px] uppercase font-bold text-muted-foreground/70">
                            Stay Duration
                          </p>
                          <p className="font-semibold text-primary truncate flex items-center gap-1">
                            <Clock className="size-3" />
                            {duration}
                          </p>
                        </div>
                      </div>

                      {(stay.notes || stay.dischargeNote || stay.transferReason) && (
                        <div className="text-xs text-muted-foreground bg-muted/40 p-2.5 rounded-lg border border-border/30 space-y-1">
                          {stay.notes && (
                            <p>
                              <span className="font-semibold text-foreground/80">Notes:</span>{" "}
                              {stay.notes}
                            </p>
                          )}
                          {stay.dischargeNote && (
                            <p>
                              <span className="font-semibold text-foreground/80">
                                Discharge note:
                              </span>{" "}
                              {stay.dischargeNote}
                            </p>
                          )}
                          {stay.transferReason && (
                            <p>
                              <span className="font-semibold text-foreground/80">
                                Transfer reason:
                              </span>{" "}
                              {stay.transferReason}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </ScrollArea>

        {totalPages > 1 && (
          <div className="p-3 border-t border-border/50 bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
