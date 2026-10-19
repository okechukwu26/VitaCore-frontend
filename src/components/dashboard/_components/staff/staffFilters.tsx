import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetDepartmentByLocationId, useGetAllLocations } from "@/hooks"; // adjust to your hooks
import { ALL } from "./types";

export interface StaffFilterState {
  search: string;
  locationId: string;
  departmentId: string;
}

interface Props {
  filters: StaffFilterState;
  onChange: (patch: Partial<StaffFilterState>) => void;
  isFetching: boolean;
}

export function StaffFilters({ filters, onChange, isFetching }: Props) {
  const { data: locations = [] } = useGetAllLocations();
  const hasLocation = filters.locationId !== ALL;
  const { data: departments = [] } = useGetDepartmentByLocationId(
    hasLocation ? filters.locationId : "",
  );

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <div className="relative w-full sm:w-80">
        {isFetching ? (
          <Loader2 className="absolute left-2.5 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
        ) : (
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        )}
        <Input
          placeholder="Search name, email, license #, employee no..."
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          className="h-9 pl-9"
        />
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <Select
          value={filters.locationId}
          // changing location invalidates the chosen department
          onValueChange={(v) => onChange({ locationId: v, departmentId: ALL })}
        >
          <SelectTrigger className="h-9 w-full sm:w-40">
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Locations</SelectItem>
            {locations.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.departmentId}
          disabled={!hasLocation}
          onValueChange={(v) => onChange({ departmentId: v })}
        >
          <SelectTrigger className="h-9 w-full sm:w-44">
            <SelectValue
              placeholder={
                hasLocation ? "All Departments" : "Pick a location first"
              }
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Departments</SelectItem>
            {departments.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
