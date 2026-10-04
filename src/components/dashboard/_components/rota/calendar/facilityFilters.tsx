import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useGetAllLocations } from "@/hooks/query/location";
import { useDepartmentsQuery } from "@/hooks/query/department";
import type { FacilityFilterState } from "./calendar-utils";

interface Option {
    value: string;
    label: string;
}

const SHIFT_TYPE_OPTIONS: Option[] = [
    { value: "all", label: "All Shift Types" },
    { value: "MORNING", label: "Morning Shift" },
    { value: "AFTERNOON", label: "Afternoon Shift" },
    { value: "NIGHT", label: "Night Shift" },
    { value: "ON_CALL", label: "On-Call Duty" },
];

const LEAVE_STATUS_OPTIONS: Option[] = [
    { value: "all", label: "All Leave Statuses" },
    { value: "PENDING", label: "Pending Review" },
    { value: "APPROVED", label: "Approved Leave" },
    { value: "REJECTED", label: "Rejected" },
];

function FilterSelect({
    value,
    onChange,
    options,
}: {
    value: string;
    onChange: (value: string) => void;
    options: Option[];
}) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger className="h-8 w-full min-w-0 text-xs">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {options.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                        {o.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

interface Props {
    value: FacilityFilterState;
    onChange: (next: FacilityFilterState) => void;
}

// Rendered only on the facility calendar, so these lookups don't run on "mine"
export function FacilityFilters({ value, onChange }: Props) {
    const { data: locations = [] } = useGetAllLocations();
    const { data: departments = [] } = useDepartmentsQuery();

    const set = (key: keyof FacilityFilterState) => (v: string) =>
        onChange({ ...value, [key]: v });

    return (
        <div className="grid grid-cols-1 gap-3 border-t border-border/60 pt-3 sm:grid-cols-2 md:grid-cols-4">
            <FilterSelect
                value={value.locationId}
                onChange={set("locationId")}
                options={[
                    { value: "all", label: "All Locations" },
                    ...locations.map((l) => ({ value: l.id, label: l.name })),
                ]}
            />
            <FilterSelect
                value={value.departmentId}
                onChange={set("departmentId")}
                options={[
                    { value: "all", label: "All Departments" },
                    ...departments.map((d) => ({ value: d.id, label: d.name })),
                ]}
            />
            <FilterSelect
                value={value.shiftType}
                onChange={set("shiftType")}
                options={SHIFT_TYPE_OPTIONS}
            />
            <FilterSelect
                value={value.leaveStatus}
                onChange={set("leaveStatus")}
                options={LEAVE_STATUS_OPTIONS}
            />
        </div>
    );
}