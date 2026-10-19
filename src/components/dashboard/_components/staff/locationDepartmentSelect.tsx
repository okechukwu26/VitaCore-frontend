import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetDepartmentByLocationId, useGetAllLocations } from "@/hooks"; // adjust to your hooks
import { NONE } from "./types";

interface Props {
  locationId: string; // NONE when unset
  departmentId: string; // NONE when unset
  // one patch for both fields, so changing location can clear department atomically
  onChange: (v: { locationId: string; departmentId: string }) => void;
}

export function LocationDepartmentSelect({
  locationId,
  departmentId,
  onChange,
}: Props) {
  const { data: locations = [] } = useGetAllLocations();
  const hasLocation = locationId !== NONE;
  const { data: departments = [], isLoading } = useGetDepartmentByLocationId(
    hasLocation ? locationId : "",
  );

  console.log(locations);

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1.5">
        <Label>Location</Label>
        <Select
          value={locationId}
          onValueChange={(v) => onChange({ locationId: v, departmentId: NONE })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select location" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>Unassigned</SelectItem>
            {locations.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Department</Label>
        <Select
          value={departmentId}
          disabled={!hasLocation}
          onValueChange={(v) => onChange({ locationId, departmentId: v })}
        >
          <SelectTrigger>
            <SelectValue
              placeholder={
                !hasLocation
                  ? "Select a location first"
                  : isLoading
                    ? "Loading…"
                    : "Select department"
              }
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>Unassigned</SelectItem>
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
