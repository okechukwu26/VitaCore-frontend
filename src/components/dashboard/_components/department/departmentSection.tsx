import { useCallback, useMemo, useState } from "react";
import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  useGetDepartmentStats,
  useGetPaginatedDepartment,
} from "@/hooks/query/department";
import { useGetAllLocations } from "@/hooks/query/location";
import { Department } from "@/interface/department";
import { DepartmentCard } from "./departmentCard";
import { DepartmentFormDialog } from "./departformDialog";
import { DepartmentTable } from "./departmentTable";
import { SearchBar } from "@/components/ui/search-bar";
import { cn } from "@/lib/utils";

export function DepartmentsSection() {
  const { data, isLoading, isError, refetch, updateQuery, query } =
    useGetPaginatedDepartment();
  const {
    data: stats,
    isLoading: statsLoading,
    refetch: statsRefetch,
  } = useGetDepartmentStats();
  const departmentStats = stats as { active: number; inActive: number };
  const { data: locations } = useGetAllLocations();
  const departments = data?.data.result;

  const [locationFilter, setLocationFilter] = useState("all");
  const [activeFilter, setActiveFilter] = useState<true | false>(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(
    null,
  );
  const [pendingDeactivation, setPendingDeactivation] =
    useState<Department | null>(null);

  const filteredDepartments = useMemo(() => {
    if (!departments) return [];
    if (locationFilter === "none") {
      return departments.filter((d) => !d.locationId);
    }
    return departments;
  }, [departments, locationFilter]);

  const locationNameFor = useCallback(
    (locationId?: string | null) =>
      locations?.find((l) => l.id === locationId)?.name ?? "No location",
    [locations],
  );

  const handleStatToggle = useCallback(
    (status: true | false) => {
      // const next = activeFilter === status ?  : status;
      setActiveFilter(status);
      updateQuery({ status });
    },
    [activeFilter, updateQuery],
  );

  const handleAddClick = useCallback(() => {
    setEditingDepartment(null);
    setFormOpen(true);
  }, []);

  const handleEditClick = useCallback((department: Department) => {
    setEditingDepartment(department);
    setFormOpen(true);
  }, []);

  const handleLocationChange = useCallback(
    (loc: string) => {
      setLocationFilter(loc);
      updateQuery({ locationId: loc === "all" || loc === "none" ? "" : loc });
    },
    [updateQuery],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={query.search ?? ""}
          onChange={(search) => updateQuery({ search: search || "", page: 1 })}
          placeholder="Search departments..."
          className="w-full sm:max-w-xs"
        />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
        <button
          type="button"
          onClick={() => handleStatToggle(true)}
          className={cn(
            "rounded-xl border p-3 text-left transition-colors",
            activeFilter
              ? "border-primary bg-primary/5 ring-1 ring-primary"
              : "border-border hover:bg-muted/50",
          )}
        >
          <p className="text-xs text-muted-foreground">Active</p>
          {statsLoading ? (
            <Skeleton className="h-6 w-10 mt-1" />
          ) : (
            <p className="text-lg font-semibold">
              {departmentStats?.active ?? 0}
            </p>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleStatToggle(false)}
          className={cn(
            "rounded-xl border p-3 text-left transition-colors",
            !activeFilter
              ? "border-primary bg-primary/5 ring-1 ring-primary"
              : "border-border hover:bg-muted/50",
          )}
        >
          <p className="text-xs text-muted-foreground">Inactive</p>
          {statsLoading ? (
            <Skeleton className="h-6 w-10 mt-1" />
          ) : (
            <p className="text-lg font-semibold">
              {departmentStats?.inActive ?? 0}
            </p>
          )}
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <p className="text-xs text-muted-foreground">
            {filteredDepartments.length} departments
          </p>
          <Select value={locationFilter} onValueChange={handleLocationChange}>
            <SelectTrigger className="h-7 w-[180px] text-xs">
              <SelectValue placeholder="Filter by location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              {locations?.map((loc) => (
                <SelectItem key={loc.id} value={loc.id}>
                  {loc.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          size="sm"
          className="rounded-xl text-xs"
          onClick={handleAddClick}
        >
          <Plus className="size-3.5 mr-1.5" />
          Add Department
        </Button>
      </div>

      {isLoading && (
        <>
          <div className="hidden md:block space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-11 rounded-lg" />
            ))}
          </div>
          <div className="grid gap-3 md:hidden">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        </>
      )}

      {isError && !isLoading && (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            Couldn't load departments.
          </p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && filteredDepartments.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <Building2 className="size-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No departments match this filter.
          </p>
        </div>
      )}

      {!isLoading && !isError && filteredDepartments.length > 0 && (
        <>
          <div className="hidden md:block rounded-xl border">
            <DepartmentTable
              departments={filteredDepartments}
              onDeactivate={setPendingDeactivation}
              onEdit={(department: Department) => {
                setEditingDepartment(department);
                setFormOpen(true);
              }}
            />
          </div>
          <div className="grid gap-3 md:hidden">
            {filteredDepartments.map((department) => (
              <DepartmentCard
                key={department.id}
                department={department}
                onEdit={handleEditClick}
                onDeactivate={setPendingDeactivation}
              />
            ))}
          </div>
        </>
      )}

      <DepartmentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        department={editingDepartment}
        refetch={() => {
          refetch();
          statsRefetch();
        }}
      />

      <AlertDialog
        open={Boolean(pendingDeactivation)}
        onOpenChange={(open) => !open && setPendingDeactivation(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Deactivate {pendingDeactivation?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Staff currently assigned to this department will keep their
              assignment, but it won't be selectable for new assignments until
              reactivated.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
