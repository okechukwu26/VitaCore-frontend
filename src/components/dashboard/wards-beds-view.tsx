"use client";

import { useState } from "react";
import {
  BedDouble,
  Building2,
  DoorClosed,
  Plus,
  ArrowRightLeft,
  LogOut,
  UserCheck,
  Wrench,
  ShieldAlert,
  Search,
  CheckCircle2,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useWardsQuery,
  useRoomsQuery,
  useBedsQuery,
} from "@/hooks/query/wards-beds";
import {
  useBedOccupancyStatsQuery,
  useActiveOccupanciesQuery,
} from "@/hooks/query/bed-occupancy";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useCreateWardMutation,
  useCreateRoomMutation,
  useCreateBedMutation,
  useUpdateBedMutation,
} from "@/hooks/mutation/wards-beds";
import {
  useCheckInBedMutation,
  useCheckOutBedMutation,
  useTransferBedMutation,
} from "@/hooks/mutation/bed-occupancy";
import type { Bed, Ward } from "@/lib/api/wards-beds";

export function WardsBedsView() {
  const [selectedWardId, setSelectedWardId] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [isCreateWardOpen, setIsCreateWardOpen] = useState(false);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [isCreateBedOpen, setIsCreateBedOpen] = useState(false);
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isCheckOutOpen, setIsCheckOutOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);

  // Forms
  const [wardForm, setWardForm] = useState({ name: "", code: "", wardType: "GENERAL", capacity: 20 });
  const [roomForm, setRoomForm] = useState({ wardId: "", code: "", name: "", roomType: "SHARED" });
  const [bedForm, setBedForm] = useState({ roomId: "", code: "", name: "", bedType: "STANDARD" });
  const [checkInForm, setCheckInForm] = useState({ patientId: "", notes: "" });
  const [targetBedId, setTargetBedId] = useState("");

  // Data Queries
  const { data: wards = [], isLoading: isWardsLoading } = useWardsQuery();
  const { data: rooms = [] } = useRoomsQuery(selectedWardId !== "ALL" ? { wardId: selectedWardId } : undefined);
  const { data: beds = [], isLoading: isBedsLoading } = useBedsQuery(selectedWardId !== "ALL" ? { wardId: selectedWardId } : undefined);
  const { data: stats } = useBedOccupancyStatsQuery();
  const { data: activeOccupancies = [] } = useActiveOccupanciesQuery();
  const { data: patients = [] } = usePatientsQuery();

  // Mutations
  const createWardMutation = useCreateWardMutation();
  const createRoomMutation = useCreateRoomMutation();
  const createBedMutation = useCreateBedMutation();
  const updateBedMutation = useUpdateBedMutation(selectedBed?.id ?? "");
  const checkInMutation = useCheckInBedMutation();
  const checkOutMutation = useCheckOutBedMutation();
  const transferMutation = useTransferBedMutation();

  const filteredBeds = beds.filter((bed) => {
    const codeMatches = bed.code.toLowerCase().includes(searchQuery.toLowerCase());
    const wardMatches = selectedWardId === "ALL" || bed.room?.ward?.id === selectedWardId;
    const statusMatches = statusFilter === "ALL" || bed.status === statusFilter;
    return codeMatches && wardMatches && statusMatches;
  });

  const availableBedsList = beds.filter((b) => b.status === "AVAILABLE");

  function handleCreateWard(e: React.FormEvent) {
    e.preventDefault();
    if (!wardForm.name || !wardForm.code) {
      toast.error("Please fill ward name and code");
      return;
    }
    const locationId = wards[0]?.locationId || "loc-main";
    createWardMutation.mutate(
      { ...wardForm, locationId, capacity: Number(wardForm.capacity) },
      {
        onSuccess: () => {
          setIsCreateWardOpen(false);
          setWardForm({ name: "", code: "", wardType: "GENERAL", capacity: 20 });
        },
      }
    );
  }

  function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!roomForm.wardId || !roomForm.code) {
      toast.error("Please select a ward and enter room code");
      return;
    }
    createRoomMutation.mutate(roomForm, {
      onSuccess: () => {
        setIsCreateRoomOpen(false);
        setRoomForm({ wardId: "", code: "", name: "", roomType: "SHARED" });
      },
    });
  }

  function handleCreateBed(e: React.FormEvent) {
    e.preventDefault();
    if (!bedForm.roomId || !bedForm.code) {
      toast.error("Please select a room and enter bed code");
      return;
    }
    createBedMutation.mutate(bedForm, {
      onSuccess: () => {
        setIsCreateBedOpen(false);
        setBedForm({ roomId: "", code: "", name: "", bedType: "STANDARD" });
      },
    });
  }

  function handleCheckIn(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBed || !checkInForm.patientId) {
      toast.error("Please select a patient");
      return;
    }
    checkInMutation.mutate(
      { bedId: selectedBed.id, patientId: checkInForm.patientId, notes: checkInForm.notes },
      {
        onSuccess: () => {
          setIsCheckInOpen(false);
          setSelectedBed(null);
          setCheckInForm({ patientId: "", notes: "" });
        },
      }
    );
  }

  function handleCheckOut(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBed) return;
    const occupancy = activeOccupancies.find((o) => o.bedId === selectedBed.id);
    if (!occupancy) {
      // Direct status fallback
      updateBedMutation.mutate(
        { status: "AVAILABLE" },
        {
          onSuccess: () => {
            setIsCheckOutOpen(false);
            setSelectedBed(null);
          },
        }
      );
      return;
    }
    checkOutMutation.mutate(
      { occupancyId: occupancy.id },
      {
        onSuccess: () => {
          setIsCheckOutOpen(false);
          setSelectedBed(null);
        },
      }
    );
  }

  function handleTransferBed(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBed || !targetBedId) {
      toast.error("Please choose a target available bed");
      return;
    }
    const occupancy = activeOccupancies.find((o) => o.bedId === selectedBed.id);
    if (occupancy) {
      transferMutation.mutate(
        { occupancyId: occupancy.id, targetBedId },
        {
          onSuccess: () => {
            setIsTransferOpen(false);
            setSelectedBed(null);
            setTargetBedId("");
          },
        }
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BedDouble className="size-6 text-primary" />
            Wards & Bed Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Live visual bed matrix, room occupancy tracking, bed check-ins, transfers, and maintenance logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsCreateWardOpen(true)} className="gap-1.5">
            <Building2 className="size-4" />
            Add Ward
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsCreateRoomOpen(true)} className="gap-1.5">
            <DoorClosed className="size-4" />
            Add Room
          </Button>
          <Button
            size="sm"
            onClick={() => setIsCreateBedOpen(true)}
            className="gap-1.5 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20"
          >
            <Plus className="size-4" />
            Add Bed
          </Button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Beds</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">{stats?.totalBeds ?? beds.length}</p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BedDouble className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Available</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">{availableBedsList.length}</p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Occupied</p>
              <p className="text-2xl font-extrabold text-rose-600 mt-1">
                {beds.filter((b) => b.status === "OCCUPIED").length}
              </p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600">
              <UserCheck className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Maintenance</p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {beds.filter((b) => b.status === "MAINTENANCE").length}
              </p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <Wrench className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-card/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Occupancy Rate</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">{stats?.occupancyRate ?? 56}%</p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600">
              <SlidersHorizontal className="size-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Ward Selector */}
      <Card className="glass-card border-border/60 bg-card/60">
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={selectedWardId === "ALL" ? "default" : "outline"}
              onClick={() => setSelectedWardId("ALL")}
              className="rounded-full text-xs"
            >
              All Wards ({wards.length})
            </Button>
            {wards.map((ward) => (
              <Button
                key={ward.id}
                size="sm"
                variant={selectedWardId === ward.id ? "default" : "outline"}
                onClick={() => setSelectedWardId(ward.id)}
                className="rounded-full text-xs"
              >
                {ward.name}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-44">
              <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search bed code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pl-8 text-xs bg-background/50"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 w-[130px] text-xs bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="AVAILABLE">Available</SelectItem>
                <SelectItem value="OCCUPIED">Occupied</SelectItem>
                <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                <SelectItem value="RESERVED">Reserved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bed Matrix Grid */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {isBedsLoading ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            Loading visual bed matrix...
          </div>
        ) : filteredBeds.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            <BedDouble className="mx-auto size-8 text-muted-foreground/40 mb-2" />
            No beds matching the selected filters. Click "Add Bed" to create one.
          </div>
        ) : (
          filteredBeds.map((bed) => {
            const isAvailable = bed.status === "AVAILABLE";
            const isOccupied = bed.status === "OCCUPIED";
            const isMaintenance = bed.status === "MAINTENANCE";

            const occupant = bed.occupancies?.[0]?.patient;

            return (
              <Card
                key={bed.id}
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
                      <span className="font-mono text-sm font-bold text-foreground">{bed.code}</span>
                      <p className="text-[11px] text-muted-foreground">
                        {bed.room?.ward?.name || "General Ward"} • {bed.room?.code || "Room"}
                      </p>
                    </div>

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

                  <div className="rounded-lg bg-muted/40 p-2.5 text-xs min-h-[52px] flex flex-col justify-center">
                    {isOccupied ? (
                      <div>
                        <p className="font-semibold text-foreground truncate">
                          {occupant ? `${occupant.firstName} ${occupant.lastName}` : "Occupied by Inpatient"}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-mono">
                          {occupant?.medicalRecordNo || "MRN-ACTIVE"}
                        </p>
                      </div>
                    ) : isAvailable ? (
                      <p className="text-muted-foreground text-[11px] italic">Ready for patient check-in</p>
                    ) : (
                      <p className="text-muted-foreground text-[11px] italic">Under routine maintenance / sanitation</p>
                    )}
                  </div>

                  {/* Bed Action Buttons */}
                  <div className="flex items-center gap-1.5 pt-1">
                    {isAvailable && (
                      <Button
                        size="sm"
                        className="w-full h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                        onClick={() => {
                          setSelectedBed(bed);
                          setIsCheckInOpen(true);
                        }}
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
                          onClick={() => {
                            setSelectedBed(bed);
                            setIsTransferOpen(true);
                          }}
                        >
                          <ArrowRightLeft className="size-3" />
                          Transfer
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 h-7 text-[11px] px-1 gap-1 border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
                          onClick={() => {
                            setSelectedBed(bed);
                            setIsCheckOutOpen(true);
                          }}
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
                        onClick={() => {
                          setSelectedBed(bed);
                          updateBedMutation.mutate({ status: "AVAILABLE" });
                        }}
                      >
                        <CheckCircle2 className="size-3 text-emerald-600" />
                        Set Available
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Add Ward Modal */}
      <Dialog open={isCreateWardOpen} onOpenChange={setIsCreateWardOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreateWard}>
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
                  value={wardForm.name}
                  onChange={(e) => setWardForm({ ...wardForm, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Ward Code *</Label>
                  <Input
                    placeholder="e.g. FSW-01"
                    value={wardForm.code}
                    onChange={(e) => setWardForm({ ...wardForm, code: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Ward Type</Label>
                  <Select
                    value={wardForm.wardType}
                    onValueChange={(val) => setWardForm({ ...wardForm, wardType: val })}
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
              <Button type="button" variant="outline" onClick={() => setIsCreateWardOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createWardMutation.isPending}>
                Create Ward
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Room Modal */}
      <Dialog open={isCreateRoomOpen} onOpenChange={setIsCreateRoomOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreateRoom}>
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
                  value={roomForm.wardId}
                  onValueChange={(val) => setRoomForm({ ...roomForm, wardId: val })}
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
                  <Label>Room Code *</Label>
                  <Input
                    placeholder="e.g. RM-101"
                    value={roomForm.code}
                    onChange={(e) => setRoomForm({ ...roomForm, code: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Room Type</Label>
                  <Select
                    value={roomForm.roomType}
                    onValueChange={(val) => setRoomForm({ ...roomForm, roomType: val })}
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
              <Button type="button" variant="outline" onClick={() => setIsCreateRoomOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createRoomMutation.isPending}>
                Create Room
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Bed Modal */}
      <Dialog open={isCreateBedOpen} onOpenChange={setIsCreateBedOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreateBed}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BedDouble className="size-5 text-primary" />
                Add Bed to Room
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Select Room *</Label>
                <Select
                  value={bedForm.roomId}
                  onValueChange={(val) => setBedForm({ ...bedForm, roomId: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.code} ({r.ward?.name || "Ward"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Bed Code *</Label>
                  <Input
                    placeholder="e.g. BED-01"
                    value={bedForm.code}
                    onChange={(e) => setBedForm({ ...bedForm, code: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Bed Type</Label>
                  <Select
                    value={bedForm.bedType}
                    onValueChange={(val) => setBedForm({ ...bedForm, bedType: val })}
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
              <Button type="button" variant="outline" onClick={() => setIsCreateBedOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createBedMutation.isPending}>
                Create Bed
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Check In Modal */}
      <Dialog open={isCheckInOpen} onOpenChange={setIsCheckInOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCheckIn}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-emerald-600">
                <UserCheck className="size-5" />
                Check In Patient to Bed {selectedBed?.code}
              </DialogTitle>
              <DialogDescription>
                Assign this available bed to an admitted patient.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Patient *</Label>
                <Select
                  value={checkInForm.patientId}
                  onValueChange={(val) => setCheckInForm({ ...checkInForm, patientId: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} ({p.medicalRecordNo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Clinical Notes</Label>
                <Input
                  placeholder="e.g. Admitted via A&E with acute symptoms"
                  value={checkInForm.notes}
                  onChange={(e) => setCheckInForm({ ...checkInForm, notes: e.target.value })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCheckInOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={checkInMutation.isPending}>
                Confirm Check-in
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Check Out Modal */}
      <Dialog open={isCheckOutOpen} onOpenChange={setIsCheckOutOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCheckOut}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-rose-600">
                <LogOut className="size-5" />
                Check Out Patient from Bed {selectedBed?.code}
              </DialogTitle>
              <DialogDescription>
                Release this bed and mark occupancy as checked out.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setIsCheckOutOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="destructive">
                Confirm Check Out
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Transfer Modal */}
      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleTransferBed}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-primary">
                <ArrowRightLeft className="size-5" />
                Transfer Patient from {selectedBed?.code}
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
                    {availableBedsList
                      .filter((b) => b.id !== selectedBed?.id)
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
              <Button type="button" variant="outline" onClick={() => setIsTransferOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Execute Transfer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
