import { useCallback, useMemo, useState } from "react";
import { Building2, MoreHorizontal, Pencil, Plus, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { useGetPaginatedDepartment } from "@/hooks/query/department";
import { useGetAllLocations } from "@/hooks/query/location";
import { Department } from "@/interface/department";
import { DepartmentCard } from "./departmentCard";
import { DepartmentFormDialog } from "./departformDialog";
import { DepartmentTable } from "./departmentTable";

export function DepartmentsSection() {
  const { data, isLoading, isError, refetch, updateQuery } =
    useGetPaginatedDepartment();
  const { data: locations } = useGetAllLocations();
  const departments = data?.data.result;

  const [locationFilter, setLocationFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(
    null,
  );
  const [pendingDeactivation, setPendingDeactivation] =
    useState<Department | null>(null);

  // Client-side refinement of what the server already filtered by locationId —
  // "none" (no location assigned) has no server-side equivalent, so it's
  // applied here rather than as a query param.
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

  // const handleConfirmDeactivate = useCallback(() => {
  //   if (!pendingDeactivation) return;
  //   deactivateMutation.mutate(pendingDeactivation.id, {
  //     onSettled: () => setPendingDeactivation(null),
  //   });
  // }, [pendingDeactivation, deactivateMutation]);

  return (
    <div className="space-y-4">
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
              <SelectItem value="none">No location</SelectItem>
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
          {/* Desktop: table */}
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

          {/* Mobile: stacked cards */}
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
        refetch={refetch}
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
            {/* <AlertDialogAction onClick={handleConfirmDeactivate}>
              Deactivate
            </AlertDialogAction> */}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
