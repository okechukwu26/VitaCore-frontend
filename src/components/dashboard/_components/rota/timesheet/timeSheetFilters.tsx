import { Building2, Calendar, Filter, MapPin, Search, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type {
    SetFilter,
    StatusFilter,
    TimesheetFilterState,
} from "./useTimeSheetFilters";

interface Option {
    value: string;
    label: string;
}

const STATUS_OPTIONS: Option[] = [
    { value: "all", label: "All Statuses" },
    { value: "OPEN", label: "Open" },
    { value: "SUBMITTED", label: "Awaiting Review" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
];

function FilterSelect({
    icon: Icon,
    value,
    onChange,
    placeholder,
    options,
}: {
    icon: LucideIcon;
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    options: Option[];
}) {
    return (
        <div className="flex min-w-0 items-center gap-1.5">
            <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger className="h-9 w-full min-w-0 text-xs">
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {options.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                            {o.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

interface Props {
    mine: boolean;
    filters: TimesheetFilterState;
    onChange: SetFilter;
    onReset: () => void;
    hasActiveFilters: boolean;
    locations: { id: string; name: string }[];
    departments: { id: string; name: string }[];
}

export function TimesheetFilters({
    mine,
    filters,
    onChange,
    onReset,
    hasActiveFilters,
    locations,
    departments,
}: Props) {
    return (
        <Card className="border-border/60 shadow-xs">
            <CardContent className="space-y-4 p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={mine ? "Search timesheets…" : "Search staff name, email…"}
                            value={filters.search}
                            onChange={(e) => onChange("search", e.target.value)}
                            className="h-9 pl-9 text-xs"
                        />
                    </div>

                    <FilterSelect
                        icon={MapPin}
                        value={filters.locationId}
                        onChange={(v) => onChange("locationId", v)}
                        placeholder="All Locations"
                        options={[
                            { value: "all", label: "All Locations" },
                            ...locations.map((l) => ({ value: l.id, label: l.name })),
                        ]}
                    />

                    <FilterSelect
                        icon={Building2}
                        value={filters.departmentId}
                        onChange={(v) => onChange("departmentId", v)}
                        placeholder="All Departments"
                        options={[
                            { value: "all", label: "All Departments" },
                            ...departments.map((d) => ({ value: d.id, label: d.name })),
                        ]}
                    />

                    <FilterSelect
                        icon={Filter}
                        value={filters.status}
                        onChange={(v) => onChange("status", v as StatusFilter)}
                        placeholder="All Statuses"
                        options={STATUS_OPTIONS}
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/40 pt-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-medium text-muted-foreground">Period:</span>
                        <Input
                            type="date"
                            value={filters.periodStart}
                            onChange={(e) => onChange("periodStart", e.target.value)}
                            className="h-8 w-36 text-xs"
                        />
                        <span className="text-muted-foreground">to</span>
                        <Input
                            type="date"
                            value={filters.periodEnd}
                            onChange={(e) => onChange("periodEnd", e.target.value)}
                            className="h-8 w-36 text-xs"
                        />
                    </div>

                    {hasActiveFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs text-muted-foreground hover:text-foreground"
                            onClick={onReset}
                        >
                            Clear all filters
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}