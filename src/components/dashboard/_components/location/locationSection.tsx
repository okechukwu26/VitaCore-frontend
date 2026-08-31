import { useCallback, useMemo } from "react";
import { MapPin, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { LocationCard } from "./locationCard";
import { LocationTable } from "./locationTable";
import { LocationPagination } from "./locationPagination";
import { LocationFormDialog } from "./locationformDialog";
import {
  useGetLocationStats,
  useGetPaginatedLocation,
} from "@/hooks/query/location";

import { Location, LocationStatus } from "@/interface/location";
import { useUpdateLocationStatus } from "@/hooks/mutation/location";
import { useState } from "react";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { FilterBar, FilterFieldConfig } from "@/components/ui/filter-bar";
import { SearchBar } from "@/components/ui/search-bar";
import { cn } from "@/lib/utils";

export function LocationsSection() {
  const { data, isLoading, isError, refetch, query, updateQuery } =
    useGetPaginatedLocation();
  const [status, setStatus] = useState<LocationStatus | null>(null);
  const updateLocationStatus = useUpdateLocationStatus(status!);

  const {
    data: stats,
    isLoading: statsLoading,
    refetch: statRefetch,
  } = useGetLocationStats();
  const locationStat = stats as {
    active: number;
    inActive: number;
  };

  const filterFields: FilterFieldConfig[] = useMemo(
    () => [
      {
        key: "status",
        label: "Status",
        placeholder: "Any status",
        options: [
          { value: "ACTIVE", label: "Active" },
          { value: "INACTIVE", label: "Inactive" },
          { value: "SUSPENDED", label: "Suspended" },
          { value: "PENDING", label: "Pending" },
          { value: "CLOSED", label: "Closed" },
          { value: "ARCHIVED", label: "Archived" },
        ],
      },
      {
        key: "sortOrder",
        label: "Sort",
        placeholder: "Newest first",
        options: [
          { value: "desc", label: "Newest first" },
          { value: "asc", label: "Oldest first" },
        ],
      },
    ],
    [],
  );
  const activeFilter = query.status ?? "ACTIVE";

  const handleStatToggle = useCallback(
    (status: "ACTIVE" | "INACTIVE") => {
      updateQuery({ status, page: 1 });
    },
    [updateQuery],
  );

  const locations = data?.data?.result;
  const total = data?.data?.total ?? 0;
  const totalPages = data?.data?.totalPages ?? 1;

  const [formOpen, setFormOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [pendingDeactivation, setPendingDeactivation] =
    useState<Location | null>(null);

  const handleAddClick = useCallback(() => {
    setEditingLocation(null);
    setFormOpen(true);
  }, []);

  const handleEditClick = useCallback((location: Location) => {
    setEditingLocation(location);
    setFormOpen(true);
  }, []);

  const handleConfirmDeactivate = useCallback(() => {
    if (!pendingDeactivation) return;
    updateLocationStatus.mutate(pendingDeactivation.id, {
      onSettled: () => {
        statRefetch();
        setPendingDeactivation(null);
      },
    });
  }, [pendingDeactivation, updateLocationStatus]);

  const handlePageChange = useCallback(
    (page: number) => updateQuery({ page }),
    [updateQuery],
  );
  const handleUpdateStatus = useCallback(
    (location: Location, status: LocationStatus) => {
      setPendingDeactivation(location);
      setStatus(status);
    },
    [setStatus],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={query.search ?? ""}
          onChange={(search) => updateQuery({ search: search || "", page: 1 })}
          placeholder="Search locations..."
          className="w-full sm:max-w-xs"
        />
        <FilterBar
          fields={filterFields}
          values={{ status: query.status, sortOrder: query.sortOrder }}
          onChange={(key, value) =>
            updateQuery({
              [key]: value === undefined ? "ACTIVE" : value,
              page: 1,
            } as any)
          }
          onClearAll={() =>
            updateQuery({ status: "ACTIVE", sortOrder: undefined, page: 1 })
          }
        />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
        <button
          type="button"
          onClick={() => handleStatToggle("ACTIVE")}
          className={cn(
            "rounded-xl border p-3 text-left transition-colors",
            activeFilter === "ACTIVE"
              ? "border-primary bg-primary/5 ring-1 ring-primary"
              : "border-border hover:bg-muted/50",
          )}
        >
          <p className="text-xs text-muted-foreground">Active</p>
          {statsLoading ? (
            <Skeleton className="h-6 w-10 mt-1" />
          ) : (
            <p className="text-lg font-semibold">{locationStat?.active ?? 0}</p>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleStatToggle("INACTIVE")}
          className={cn(
            "rounded-xl border p-3 text-left transition-colors",
            activeFilter === "INACTIVE"
              ? "border-primary bg-primary/5 ring-1 ring-primary"
              : "border-border hover:bg-muted/50",
          )}
        >
          <p className="text-xs text-muted-foreground">Inactive</p>
          {statsLoading ? (
            <Skeleton className="h-6 w-10 mt-1" />
          ) : (
            <p className="text-lg font-semibold">
              {locationStat?.inActive ?? 0}
            </p>
          )}
        </button>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {total} facility location{total === 1 ? "" : "s"}
        </p>
        <Button
          size="sm"
          className="rounded-xl text-xs"
          onClick={handleAddClick}
        >
          <Plus className="size-3.5 mr-1.5" />
          Add Location
        </Button>
      </div>

      {isLoading && (
        <>
          {/* Desktop skeleton */}
          <div className="hidden space-y-2 lg:block">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-lg" />
            ))}
          </div>
          {/* Mobile/tablet skeleton */}
          <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-xl" />
            ))}
          </div>
        </>
      )}

      {isError && !isLoading && (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            Couldn't load locations.
          </p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && locations?.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <MapPin className="size-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No locations yet. Add your first one to get started.
          </p>
        </div>
      )}

      {!isLoading && !isError && locations && locations.length > 0 && (
        <>
          {/* Desktop: table */}
          <LocationTable
            locations={locations}
            onEdit={handleEditClick}
            onDeactivate={handleUpdateStatus}
            onActivate={handleUpdateStatus}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
            {locations.map((location) => (
              <LocationCard
                key={location.id}
                location={location}
                onEdit={handleEditClick}
                onDeactivate={handleUpdateStatus}
              />
            ))}
          </div>
          <CustomPagination
            onPageChange={handlePageChange}
            page={query.page}
            totalPages={totalPages}
          />

          {/* <LocationPagination
            page={query.page}
            totalPages={totalPages}
            total={total}
            onPageChange={handlePageChange}
          /> */}
        </>
      )}

      <LocationFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        location={editingLocation}
      />

      <AlertDialog
        open={Boolean(pendingDeactivation)}
        onOpenChange={(open) => !open && setPendingDeactivation(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {status === "ACTIVE" ? "Activate" : "Deactivate"}{" "}
              {pendingDeactivation?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {status === "ACTIVE"
                ? "This location will become selectable again for staff and department assignments."
                : "Staff and departments currently assigned to this location will keep their assignment, but the location won't be selectable for new assignments until reactivated."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDeactivate}>
              {status === "ACTIVE" ? "Activate" : "Deactivate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
