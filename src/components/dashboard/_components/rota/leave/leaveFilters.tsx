import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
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
    { value: "all", label: "All Statuses" },
    { value: "PENDING", label: "Pending Review" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
    { value: "CANCELLED", label: "Cancelled" },
];

const TYPE_OPTIONS: Option[] = [
    { value: "all", label: "All Leave Types" },
    ...Object.entries(LEAVE_TYPE_LABELS).map(([value, { label }]) => ({ value, label })),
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
            <SelectTrigger className="w-full min-w-0">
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
                value={filters.locationId}
                onChange={(v) => onChange("locationId", v)}
                options={[
                    { value: "all", label: "All Locations" },
                    ...locations.map((l) => ({ value: l.id, label: l.name })),
                ]}
            />
            <FilterSelect
                value={filters.departmentId}
                onChange={(v) => onChange("departmentId", v)}
                options={[
                    { value: "all", label: "All Departments" },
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
        <Card className="border-border/70 shadow-xs">
            <CardContent className="p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search reason or staff..."
                            value={filters.search}
                            onChange={(e) => onChange("search", e.target.value)}
                            className="pl-8"
                        />
                    </div>

                    {showFacility && <FacilitySelects filters={filters} onChange={onChange} />}

                    <FilterSelect
                        value={filters.leaveType}
                        onChange={(v) => onChange("leaveType", v)}
                        options={TYPE_OPTIONS}
                    />
                    <FilterSelect
                        value={filters.status}
                        onChange={(v) => onChange("status", v)}
                        options={STATUS_OPTIONS}
                    />
                </div>
            </CardContent>
        </Card>
    );
}