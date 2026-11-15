import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useGetAllLocations } from "@/hooks/query/location";
import { useDepartmentsQuery } from "@/hooks/query/department";
import { LEAVE_TYPE_LABELS } from "./leave-utils";
import type { LeaveFilterState, SetLeaveFilter } from "./useLeaveFilters";

interface Option {
    value: string;
    label: string;
}

const STATUS_OPTIONS: Option[] = [
    { value: "all", label: "All statuses" },
    { value: "PENDING", label: "Pending review" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
    { value: "CANCELLED", label: "Cancelled" },
];

const TYPE_OPTIONS: Option[] = [
    { value: "all", label: "All leave types" },
    ...Object.entries(LEAVE_TYPE_LABELS).map(([value, { label }]) => ({
        value,
        label,
    })),
];

function FilterSelect({
    value,
    onChange,
    options,
    label,
}: {
    value: string;
    onChange: (value: string) => void;
    options: Option[];
    label: string;
}) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger className="h-10 w-full min-w-0" aria-label={label}>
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

// Mounted only on the approvals tab, so these lookups don't run on "mine"
function FacilitySelects({
    filters,
    onChange,
}: {
    filters: LeaveFilterState;
    onChange: SetLeaveFilter;
}) {
    const { data: locations = [] } = useGetAllLocations();
    const { data: departments = [] } = useDepartmentsQuery();

    return (
        <>
            <FilterSelect
                label="Filter by location"
                value={filters.locationId}
                onChange={(v) => onChange("locationId", v)}
                options={[
                    { value: "all", label: "All locations" },
                    ...locations.map((l) => ({ value: l.id, label: l.name })),
                ]}
            />
            <FilterSelect
                label="Filter by department"
                value={filters.departmentId}
                onChange={(v) => onChange("departmentId", v)}
                options={[
                    { value: "all", label: "All departments" },
                    ...departments.map((d) => ({ value: d.id, label: d.name })),
                ]}
            />
        </>
    );
}

interface Props {
    showFacility: boolean;
    filters: LeaveFilterState;
    onChange: SetLeaveFilter;
}

export function LeaveFilters({ showFacility, filters, onChange }: Props) {
    return (
        <div className="w-full min-w-0 rounded-lg border bg-card p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                <div className="relative">
                    <Search
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <Input
                        type="search"
                        aria-label="Search leave requests"
                        placeholder="Search reason or staff"
                        value={filters.search}
                        onChange={(e) => onChange("search", e.target.value)}
                        className="h-10 pl-9"
                    />
                </div>

                {showFacility && (
                    <FacilitySelects filters={filters} onChange={onChange} />
                )}

                <FilterSelect
                    label="Filter by leave type"
                    value={filters.leaveType}
                    onChange={(v) => onChange("leaveType", v)}
                    options={TYPE_OPTIONS}
                />
                <FilterSelect
                    label="Filter by status"
                    value={filters.status}
                    onChange={(v) => onChange("status", v)}
                    options={STATUS_OPTIONS}
                />
            </div>
        </div>
    );
}