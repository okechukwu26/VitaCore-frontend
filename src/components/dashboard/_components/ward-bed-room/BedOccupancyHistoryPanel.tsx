"use client";

import { useState } from "react";
import {
  BedDouble,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DoorClosed,
  Filter,
  History,
  RotateCcw,
  Search,
  User,
  Users,
  ArrowRightLeft,
  FileText,
  MapPin,
  CalendarRange,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useBedOccupancyHistoryQuery } from "@/hooks/query/bed-occupancy";
import { useWardsQuery } from "@/hooks/query/wards-beds";
import { useGetAllLocations } from "@/hooks";
import type { BedOccupancy } from "@/lib/api/bed-occupancy";

function formatDuration(checkIn?: string | null, checkOut?: string | null): string {
  if (!checkIn) return "N/A";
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

export function BedOccupancyHistoryPanel() {
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [locationId, setLocationId] = useState<string>("ALL");
  const [wardId, setWardId] = useState<string>("ALL");
  const [status, setStatus] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const { data: locations = [], isPending: isLocationsLoading } =
    useGetAllLocations();
  const { data: allWards = [] } = useWardsQuery();

  // Filter wards dropdown by selected location if one is chosen
  const filteredWards =
    locationId && locationId !== "ALL"
      ? allWards.filter((w) => w.locationId === locationId)
      : allWards;

  const { data, isLoading, refetch } = useBedOccupancyHistoryQuery({
    page,
    limit: pageSize,
    locationId: locationId === "ALL" ? undefined : locationId,
    wardId: wardId === "ALL" ? undefined : wardId,
    status: (status === "ALL" ? undefined : status) as any,
    search: search.trim() ? search.trim() : undefined,
    startDate: startDate ? startDate : undefined,
    endDate: endDate ? endDate : undefined,
  });

  const occupancies: BedOccupancy[] = data?.result ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const handleResetFilters = () => {
    setLocationId("ALL");
    setWardId("ALL");
    setStatus("ALL");
    setSearch("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const activeStaysCount = occupancies.filter((o) => o.status === "OCCUPIED").length;
  const checkedOutCount = occupancies.filter((o) => o.status === "CHECKED_OUT").length;
  const transferredCount = occupancies.filter((o) => o.status === "TRANSFERRED").length;

  return (
    <div className="space-y-6">
      {/* Top Header & Overview */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <History className="size-5 text-primary" />
            Bed Occupancy & Patient Stay History
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Audit and track patient bed assignments, durations, transfers, and check-outs across facilities.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetFilters}
            className="h-8 text-xs gap-1.5"
          >
            <RotateCcw className="size-3.5" />
            Reset Filters
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => refetch()}
            className="h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
          >
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="glass-card border-border/60 bg-card/60 p-3.5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Total Records
          </p>
          <p className="text-2xl font-extrabold text-foreground">{total}</p>
          <p className="text-[10px] text-muted-foreground">Matching active filters</p>
        </Card>

        <Card className="glass-card border-l-4 border-l-rose-500 border-border/60 bg-card/60 p-3.5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Active Occupants
          </p>
          <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            {activeStaysCount}
          </p>
          <p className="text-[10px] text-muted-foreground">Currently staying in bed</p>
        </Card>

        <Card className="glass-card border-l-4 border-l-sky-500 border-border/60 bg-card/60 p-3.5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Discharges / Past
          </p>
          <p className="text-2xl font-extrabold text-sky-600 dark:text-sky-400">
            {checkedOutCount}
          </p>
          <p className="text-[10px] text-muted-foreground">Checked out / finished</p>
        </Card>

        <Card className="glass-card border-l-4 border-l-amber-500 border-border/60 bg-card/60 p-3.5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Transfers
          </p>
          <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {transferredCount}
          </p>
          <p className="text-[10px] text-muted-foreground">Moved to another bed</p>
        </Card>
      </div>

      {/* Filter Toolbar */}
      <Card className="glass-card border-border/60 bg-card/60 shadow-sm">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Filter className="size-3.5 text-primary" />
            Filter Occupancy Records
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {/* Location Filter */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                <MapPin className="size-3 text-primary" /> Location
              </label>
              <Select
                value={locationId}
                onValueChange={(val) => {
                  setLocationId(val);
                  setWardId("ALL");
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-8 text-xs bg-background/50">
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Locations</SelectItem>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Ward Filter */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                <DoorClosed className="size-3 text-primary" /> Ward
              </label>
              <Select
                value={wardId}
                onValueChange={(val) => {
                  setWardId(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-8 text-xs bg-background/50">
                  <SelectValue placeholder="All Wards" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Wards</SelectItem>
                  {filteredWards.map((w) => (
                    <SelectItem key={w.id} value={w.id}>
                      {w.name} ({w.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                <CheckCircle2 className="size-3 text-primary" /> Stay Status
              </label>
              <Select
                value={status}
                onValueChange={(val) => {
                  setStatus(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-8 text-xs bg-background/50">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="OCCUPIED">Active (Occupied)</SelectItem>
                  <SelectItem value="CHECKED_OUT">Checked Out</SelectItem>
                  <SelectItem value="TRANSFERRED">Transferred</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Search Input */}
            <div className="space-y-1 sm:col-span-2 lg:col-span-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                <Search className="size-3 text-primary" /> Search
              </label>
              <div className="relative">
                <Input
                  placeholder="Patient, MRN, Bed..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="h-8 text-xs bg-background/50 pl-7"
                />
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" />
              </div>
            </div>

            {/* Date Range - Start */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                <CalendarRange className="size-3 text-primary" /> From Date
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="h-8 text-xs bg-background/50"
              />
            </div>

            {/* Date Range - End */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                <CalendarRange className="size-3 text-primary" /> To Date
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="h-8 text-xs bg-background/50"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Table / Records */}
      <Card className="glass-card border-border/60 bg-card/60 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent border-border/60">
                <TableHead className="w-[200px] text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Patient
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Bed & Location
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Check In
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Check Out
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Duration
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Notes / Details
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-44 text-center text-sm text-muted-foreground">
                    Loading bed occupancy records...
                  </TableCell>
                </TableRow>
              ) : occupancies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-48 text-center space-y-2">
                    <History className="size-9 text-muted-foreground/30 mx-auto" />
                    <p className="text-sm font-semibold text-foreground">
                      No occupancy records match your filters
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Try clearing the search query or changing the location/status filters.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResetFilters}
                      className="mt-2 text-xs h-7"
                    >
                      Reset All Filters
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                occupancies.map((occupancy) => {
                  const isOccupied = occupancy.status === "OCCUPIED";
                  const isCheckedOut = occupancy.status === "CHECKED_OUT";
                  const isTransferred = occupancy.status === "TRANSFERRED";

                  const ward =
                    occupancy.bed?.ward ||
                    occupancy.bed?.room?.ward;
                  const locName =
                    ward?.location?.name || "Main Facility";
                  const duration = formatDuration(
                    occupancy.checkInAt || occupancy.checkInDate,
                    occupancy.checkOutAt || occupancy.checkOutDate
                  );

                  return (
                    <TableRow
                      key={occupancy.id}
                      className="hover:bg-muted/30 border-border/50 transition-colors"
                    >
                      {/* Patient */}
                      <TableCell className="align-top py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                            <User className="size-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground text-xs leading-snug">
                              {occupancy.patient
                                ? `${occupancy.patient.firstName} ${occupancy.patient.lastName}`
                                : "Unknown Patient"}
                            </p>
                            <p className="text-[11px] font-mono text-muted-foreground">
                              {occupancy.patient?.medicalRecordNo || "MRN-N/A"}
                            </p>
                            {occupancy.patient?.phone && (
                              <p className="text-[10px] text-muted-foreground/80">
                                {occupancy.patient.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Bed & Location */}
                      <TableCell className="align-top py-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge
                              variant="secondary"
                              className="font-mono text-[11px] font-bold px-1.5 py-0 bg-muted text-foreground"
                            >
                              {occupancy.bed?.code || "Bed"}
                            </Badge>
                            {occupancy.bed?.bedType && (
                              <span className="text-[11px] text-muted-foreground">
                                ({occupancy.bed.bedType})
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-foreground/90 font-medium">
                            {ward?.name || "Direct ward"}
                            {occupancy.bed?.room?.code ? ` • Room ${occupancy.bed.room.code}` : ""}
                          </p>
                          <Badge
                            variant="outline"
                            className="text-[9px] px-1.5 py-0 text-muted-foreground border-border/60 gap-1"
                          >
                            <MapPin className="size-2.5" />
                            {locName}
                          </Badge>
                        </div>
                      </TableCell>

                      {/* Check In */}
                      <TableCell className="align-top py-3 text-xs text-foreground">
                        <p className="font-medium">
                          {formatDate(occupancy.checkInAt || occupancy.checkInDate)}
                        </p>
                        {occupancy.checkedInBy && (
                          <p className="text-[10px] text-muted-foreground truncate">
                            By: {occupancy.checkedInBy.firstName} {occupancy.checkedInBy.lastName}
                          </p>
                        )}
                      </TableCell>

                      {/* Check Out */}
                      <TableCell className="align-top py-3 text-xs text-foreground">
                        {isOccupied ? (
                          <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                            Currently active
                          </div>
                        ) : (
                          <>
                            <p className="font-medium">
                              {formatDate(occupancy.checkOutAt || occupancy.checkOutDate)}
                            </p>
                            {occupancy.checkedOutBy && (
                              <p className="text-[10px] text-muted-foreground truncate">
                                By: {occupancy.checkedOutBy.firstName} {occupancy.checkedOutBy.lastName}
                              </p>
                            )}
                          </>
                        )}
                      </TableCell>

                      {/* Duration */}
                      <TableCell className="align-top py-3 text-xs">
                        <div className="flex items-center gap-1 font-semibold text-primary">
                          <Clock className="size-3" />
                          <span>{duration}</span>
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="align-top py-3">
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
                            ? "Occupied"
                            : isCheckedOut
                            ? "Checked Out"
                            : isTransferred
                            ? "Transferred"
                            : occupancy.status}
                        </Badge>
                      </TableCell>

                      {/* Notes / Details */}
                      <TableCell className="align-top py-3 text-xs max-w-xs">
                        <div className="space-y-1">
                          {occupancy.notes && (
                            <p className="text-muted-foreground line-clamp-2">
                              <span className="font-semibold text-foreground/80">Notes:</span>{" "}
                              {occupancy.notes}
                            </p>
                          )}
                          {occupancy.dischargeNote && (
                            <p className="text-muted-foreground line-clamp-2">
                              <span className="font-semibold text-foreground/80">Discharge:</span>{" "}
                              {occupancy.dischargeNote}
                            </p>
                          )}
                          {occupancy.transferReason && (
                            <p className="text-muted-foreground line-clamp-2">
                              <span className="font-semibold text-foreground/80">Transfer:</span>{" "}
                              {occupancy.transferReason}
                            </p>
                          )}
                          {!occupancy.notes &&
                            !occupancy.dischargeNote &&
                            !occupancy.transferReason && (
                              <span className="text-muted-foreground/50 italic text-[11px]">
                                No notes recorded
                              </span>
                            )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border/60 bg-muted/20 px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Showing page <span className="font-bold text-foreground">{page}</span> of{" "}
              <span className="font-bold text-foreground">{totalPages}</span> ({total} total stays)
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
