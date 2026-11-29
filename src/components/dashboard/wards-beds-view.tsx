"use client";

import { useState } from "react";
import { BedDouble, Building2, DoorClosed, History, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useRoomsQuery,
  useBedsQuery,
  useGetPaginatedWards,
  useWardsQuery,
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
import type { Bed } from "@/lib/api/wards-beds";
import { useGetAllLocations } from "@/hooks";
import {
  AddWardModal,
  WardFormValues,
} from "./_components/ward-bed-room/modals/AddWardModal";
import {
  AddRoomModal,
  RoomFormValues,
} from "./_components/ward-bed-room/modals/AddRoomModal";
import {
  AddBedModal,
  BedFormValues,
} from "./_components/ward-bed-room/modals/AddBedModal";
import { KpiStats } from "./_components/ward-bed-room/KpiStats";
import { WardsPanel } from "./_components/ward-bed-room/WardsPanel";
import { RoomsPanel } from "./_components/ward-bed-room/RoomsPanel";
import { BedsPanel } from "./_components/ward-bed-room/BedsPanel";
import { CheckInModal } from "./_components/ward-bed-room/modals/CheckInModal";
import { CheckOutModal } from "./_components/ward-bed-room/modals/CheckOutModal";
import { TransferModal } from "./_components/ward-bed-room/modals/TransferModal";
import { BedHistoryModal } from "./_components/ward-bed-room/BedHistoryModal";
import { BedOccupancyHistoryPanel } from "./_components/ward-bed-room/BedOccupancyHistoryPanel";

// Shared look for every tab trigger. Active color is shared across all tabs.
const TAB_BASE =
  "gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors data-[state=active]:shadow-xs dark:data-[state=active]:border-transparent";

// One shared active-tab color (#0F5C6E) used across every tab in every view.
const TAB_ACTIVE =
  "data-[state=active]:bg-[#0F5C6E] data-[state=active]:text-white dark:data-[state=active]:bg-[#0F5C6E] dark:data-[state=active]:text-white";

export function WardsBedsView() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [isCreateWardOpen, setIsCreateWardOpen] = useState(false);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [isCreateBedOpen, setIsCreateBedOpen] = useState(false);
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isCheckOutOpen, setIsCheckOutOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyBed, setHistoryBed] = useState<Bed | null>(null);

  function openBedHistory(bed: Bed) {
    setHistoryBed(bed);
    setIsHistoryModalOpen(true);
  }

  const {
    data: wardsData,
    isLoading: isWardsLoading,
    query: wardQuery,
    updateQuery: updateWardQuery,
  } = useGetPaginatedWards();
  const wards = wardsData?.data?.result ?? [];
  const wardTotal = wardsData?.data?.total ?? 0;
  const wardPages = wardsData?.data?.totalPages ?? 1;

  // Full, unpaginated ward list — used to populate ward selects in the
  // Add Room / Add Bed modals (the paginated `wards` above may not
  // contain every ward, e.g. on page 2+).
  const { data: allWards = [] } = useWardsQuery();

  const { data: rooms = [] } = useRoomsQuery();
  const { data: beds = [], isLoading: isBedsLoading } = useBedsQuery();
  const { data: stats } = useBedOccupancyStatsQuery();
  const { data: activeOccupancies = [] } = useActiveOccupanciesQuery();
  const { data: patients = [] } = usePatientsQuery();
  const { data: locations = [], isPending: isLocationsLoading } =
    useGetAllLocations();

  const createWardMutation = useCreateWardMutation();
  const createRoomMutation = useCreateRoomMutation();
  const createBedMutation = useCreateBedMutation();
  const updateBedMutation = useUpdateBedMutation(selectedBed?.id ?? "");
  const checkInMutation = useCheckInBedMutation();
  const checkOutMutation = useCheckOutBedMutation();
  const transferMutation = useTransferBedMutation();

  const availableBedsList = beds.filter((b) => b.status === "AVAILABLE");

  function handleCreateWard(values: WardFormValues) {
    if (!values.name || !values.locationId) {
      toast.error("Please fill ward name and location");
      return;
    }
    createWardMutation.mutate(
      { ...values, capacity: Number(values.capacity) },
      { onSuccess: () => setIsCreateWardOpen(false) },
    );
  }

  function handleCreateRoom(values: RoomFormValues) {
    if (!values.wardId || !values.name) {
      toast.error("Please select a ward and enter a name");
      return;
    }
    createRoomMutation.mutate(values, {
      onSuccess: () => setIsCreateRoomOpen(false),
    });
  }

  function handleCreateBed(values: BedFormValues) {
    if (!values.wardId || !values.name) {
      toast.error("Please select a ward and enter a bed name");
      return;
    }
    createBedMutation.mutate(values, {
      onSuccess: () => setIsCreateBedOpen(false),
    });
  }

  function handleCheckIn(patientId: string, notes: string) {
    if (!selectedBed || !patientId) {
      toast.error("Please select a patient");
      return;
    }
    checkInMutation.mutate(
      { bedId: selectedBed.id, patientId, notes },
      {
        onSuccess: () => {
          setIsCheckInOpen(false);
          setSelectedBed(null);
        },
      },
    );
  }

  function handleCheckOut() {
    if (!selectedBed) return;
    const occupancy = activeOccupancies.find((o) => o.bedId === selectedBed.id);
    if (!occupancy) {
      updateBedMutation.mutate(
        { status: "AVAILABLE" },
        {
          onSuccess: () => {
            setIsCheckOutOpen(false);
            setSelectedBed(null);
          },
        },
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
      },
    );
  }

  function handleTransferBed(targetBedId: string) {
    if (!selectedBed || !targetBedId) {
      toast.error("Please choose a target available bed");
      return;
    }
    const occupancy = activeOccupancies.find((o) => o.bedId === selectedBed.id);
    if (!occupancy) return;
    transferMutation.mutate(
      { occupancyId: occupancy.id, targetBedId },
      {
        onSuccess: () => {
          setIsTransferOpen(false);
          setSelectedBed(null);
        },
      },
    );
  }

  function openCheckIn(bed: Bed) {
    setSelectedBed(bed);
    setIsCheckInOpen(true);
  }
  function openTransfer(bed: Bed) {
    setSelectedBed(bed);
    setIsTransferOpen(true);
  }
  function openCheckOut(bed: Bed) {
    setSelectedBed(bed);
    setIsCheckOutOpen(true);
  }
  function setBedAvailable(bed: Bed) {
    setSelectedBed(bed);
    updateBedMutation.mutate({ status: "AVAILABLE" });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BedDouble className="size-6 text-primary" />
            Wards & Bed Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage room-based and direct ward beds, live occupancy, transfers,
            and maintenance in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCreateWardOpen(true)}
            className="gap-1.5"
          >
            <Building2 className="size-4" />
            Add Ward
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCreateRoomOpen(true)}
            className="gap-1.5"
          >
            <DoorClosed className="size-4" />
            Add Room
          </Button>
          <Button
            size="sm"
            onClick={() => setIsCreateBedOpen(true)}
            className="gap-1.5 bg-primary text-primary-foreground"
          >
            <Plus className="size-4" />
            Add Bed
          </Button>
        </div>
      </div>

      <KpiStats
        totalBeds={stats?.totalBeds ?? beds.length}
        availableCount={availableBedsList.length}
        occupiedCount={beds.filter((b) => b.status === "OCCUPIED").length}
        maintenanceCount={beds.filter((b) => b.status === "MAINTENANCE").length}
        occupancyRate={stats?.occupancyRate ?? 0}
      />

      {/* Tabs: tab list on top, content stacked below */}
      <Tabs
        defaultValue="wards"
        className="flex w-full flex-col items-stretch gap-4 data-[orientation=horizontal]:flex-col"
      >
        <TabsList className="h-auto w-full max-w-full flex-wrap justify-start gap-1 self-start rounded-lg bg-muted p-1 sm:w-fit">
          <TabsTrigger value="wards" className={`${TAB_BASE} ${TAB_ACTIVE}`}>
            <Building2 className="size-3.5" />
            Wards ({wardTotal})
          </TabsTrigger>
          <TabsTrigger value="rooms" className={`${TAB_BASE} ${TAB_ACTIVE}`}>
            <DoorClosed className="size-3.5" />
            Rooms ({rooms.length})
          </TabsTrigger>
          <TabsTrigger value="beds" className={`${TAB_BASE} ${TAB_ACTIVE}`}>
            <BedDouble className="size-3.5" />
            Beds ({beds.length})
          </TabsTrigger>
          <TabsTrigger value="history" className={`${TAB_BASE} ${TAB_ACTIVE}`}>
            <History className="size-3.5" />
            Occupancy History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="wards" className="m-0 w-full flex-none">
          <WardsPanel
            wards={wards}
            rooms={rooms}
            beds={beds}
            isLoading={isWardsLoading}
            onCheckIn={openCheckIn}
            onTransfer={openTransfer}
            onCheckOut={openCheckOut}
            onSetAvailable={setBedAvailable}
            onOpenHistory={openBedHistory}
          />
          {wardPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">
                Page {wardQuery.page} of {wardPages} · {wardTotal} wards
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={wardQuery.page <= 1}
                  onClick={() => updateWardQuery({ page: wardQuery.page - 1 })}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={wardQuery.page >= wardPages}
                  onClick={() => updateWardQuery({ page: wardQuery.page + 1 })}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="rooms" className="m-0 w-full flex-none">
          <RoomsPanel rooms={rooms} isLoading={false} />
        </TabsContent>

        <TabsContent value="beds" className="m-0 w-full flex-none">
          <BedsPanel
            beds={beds}
            isLoading={isBedsLoading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onCheckIn={openCheckIn}
            onTransfer={openTransfer}
            onCheckOut={openCheckOut}
            onSetAvailable={setBedAvailable}
            onOpenHistory={openBedHistory}
          />
        </TabsContent>

        <TabsContent value="history" className="m-0 w-full flex-none">
          <BedOccupancyHistoryPanel />
        </TabsContent>
      </Tabs>

      <AddWardModal
        open={isCreateWardOpen}
        onOpenChange={setIsCreateWardOpen}
        locations={locations}
        isLocationsLoading={isLocationsLoading}
        isPending={createWardMutation.isPending}
        onSubmit={handleCreateWard}
      />
      <AddRoomModal
        open={isCreateRoomOpen}
        onOpenChange={setIsCreateRoomOpen}
        wards={allWards}
        isPending={createRoomMutation.isPending}
        onSubmit={handleCreateRoom}
      />
      <AddBedModal
        open={isCreateBedOpen}
        onOpenChange={setIsCreateBedOpen}
        wards={allWards}
        rooms={rooms}
        isPending={createBedMutation.isPending}
        onSubmit={handleCreateBed}
      />
      <CheckInModal
        open={isCheckInOpen}
        onOpenChange={setIsCheckInOpen}
        bed={selectedBed}
        patients={patients}
        isPending={checkInMutation.isPending}
        onSubmit={handleCheckIn}
      />
      <CheckOutModal
        open={isCheckOutOpen}
        onOpenChange={setIsCheckOutOpen}
        bed={selectedBed}
        onConfirm={handleCheckOut}
      />
      <TransferModal
        open={isTransferOpen}
        onOpenChange={setIsTransferOpen}
        bed={selectedBed}
        availableBeds={availableBedsList}
        isPending={transferMutation.isPending}
        onSubmit={handleTransferBed}
      />
      <BedHistoryModal
        open={isHistoryModalOpen}
        onOpenChange={setIsHistoryModalOpen}
        bed={historyBed}
      />
    </div>
  );
}
