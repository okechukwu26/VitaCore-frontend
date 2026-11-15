// components/rota/RotaFiltersBar.tsx
"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetDepartmentByLocationId } from "@/hooks";
import { CreateShiftTemplatePayload } from "@/lib/api/rota";
import { Building2, MapPin, Search } from "lucide-react";

interface RotaFiltersBarProps {
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  templateForm: CreateShiftTemplatePayload;
  setTemplateForm: React.Dispatch<
    React.SetStateAction<CreateShiftTemplatePayload>
  >;
  locations: { id: string; name: string }[];
  shiftFilter: string;
  onShiftFilterChange: (val: string) => void;
}

const SHIFT_OPTIONS = [
  { value: "ALL", label: "All Shift Types" },
  { value: "MORNING", label: "Morning Shift" },
  { value: "AFTERNOON", label: "Afternoon Shift" },
  { value: "NIGHT", label: "Night Shift" },
  { value: "ON_CALL", label: "On-Call Duty" },
];

const triggerClass = "w-full min-w-0 rounded-lg bg-card";
const iconClass = "mr-2 h-4 w-4 shrink-0 text-muted-foreground";

export function RotaFiltersBar({
  searchQuery,
  onSearchQueryChange,
  templateForm,
  setTemplateForm,
  locations,
  shiftFilter,
  onShiftFilterChange,
}: RotaFiltersBarProps) {
  const hasLocation = !!templateForm.locationId;

  const { data: departments = [], isLoading: departmentsLoading } =
    useGetDepartmentByLocationId(templateForm.locationId!);

  const handleLocationChange = (val: string) =>
    setTemplateForm((prev) => ({
      ...prev,
      locationId: val === "NONE" ? null : val,
      departmentId: null, // department belongs to a location, so reset it
    }));

  const handleDepartmentChange = (val: string) =>
    setTemplateForm((prev) => ({
      ...prev,
      departmentId: val === "NONE" ? null : val,
    }));

  return (
    // Wrapper is the query container: layout follows available width,
    // so opening or collapsing the sidebar reflows it correctly
    <div className="@container w-full min-w-0">
      <div
        className="
          grid grid-cols-1 gap-2 @md:grid-cols-2 @md:gap-3
          @xl:grid-cols-3
          @4xl:grid-cols-[minmax(0,1fr)_180px_200px_170px]
        "
      >
        {/* Search: full row until there's room to sit inline */}
        <div className="relative @md:col-span-2 @xl:col-span-3 @4xl:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search staff, ward, notes, shift name..."
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="w-full min-w-0 rounded-lg bg-card pl-9"
          />
        </div>

        <Select
          value={templateForm.locationId || "NONE"}
          onValueChange={handleLocationChange}
        >
          <SelectTrigger className={triggerClass}>
            <MapPin className={iconClass} />
            <SelectValue placeholder="Select location..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="NONE">All Locations</SelectItem>
            {locations.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={templateForm.departmentId || "NONE"}
          onValueChange={handleDepartmentChange}
          disabled={!hasLocation}
        >
          <SelectTrigger className={triggerClass}>
            <Building2 className={iconClass} />
            <SelectValue
              placeholder={
                hasLocation ? "Select department..." : "Pick a location first"
              }
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="NONE">All Departments</SelectItem>
            {departmentsLoading ? (
              <div className="px-2 py-3 text-center text-xs text-muted-foreground">
                Loading departments…
              </div>
            ) : departments.length === 0 ? (
              <div className="px-2 py-3 text-center text-xs text-muted-foreground">
                No departments in this location
              </div>
            ) : (
              departments.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>

        <Select value={shiftFilter} onValueChange={onShiftFilterChange}>
          <SelectTrigger
            className={`${triggerClass} @md:col-span-2 @xl:col-span-1`}
          >
            <SelectValue placeholder="All Shift Types" />
          </SelectTrigger>
          <SelectContent>
            {SHIFT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
