import { useMemo, useState } from "react";
import type { TimesheetStatus } from "@/lib/api/timesheet";

export type StatusFilter = TimesheetStatus | "all";

export interface TimesheetFilterState {
    search: string;
    locationId: string;
    departmentId: string;
    status: StatusFilter;
    periodStart: string;
    periodEnd: string;
}

export type SetFilter = <K extends keyof TimesheetFilterState>(
    key: K,
    value: TimesheetFilterState[K],
) => void;

const INITIAL: TimesheetFilterState = {
    search: "",
    locationId: "all",
    departmentId: "all",
    status: "all",
    periodStart: "",
    periodEnd: "",
};

export function useTimesheetFilters() {
    const [filters, setFilters] = useState<TimesheetFilterState>(INITIAL);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Any filter change goes back to page 1
    const setFilter: SetFilter = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
        setPage(1);
    };

    const reset = () => {
        setFilters(INITIAL);
        setPage(1);
    };

    const changePageSize = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    const hasActiveFilters = (
        Object.keys(INITIAL) as (keyof TimesheetFilterState)[]
    ).some((k) => filters[k] !== INITIAL[k]);

    const params = useMemo(
        () => ({
            search: filters.search.trim() || undefined,
            locationId: filters.locationId !== "all" ? filters.locationId : undefined,
            departmentId:
                filters.departmentId !== "all" ? filters.departmentId : undefined,
            status: filters.status !== "all" ? filters.status : undefined,
            periodStart: filters.periodStart || undefined,
            periodEnd: filters.periodEnd || undefined,
            page,
            pageSize,
        }),
        [filters, page, pageSize],
    );

    return {
        filters,
        setFilter,
        reset,
        hasActiveFilters,
        page,
        setPage,
        pageSize,
        changePageSize,
        params,
    };
}