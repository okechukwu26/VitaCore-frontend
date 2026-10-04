import { useMemo, useState } from "react";
import type { LeaveStatus, LeaveType } from "@/lib/api/leave";
import { PAGE_SIZE } from "./leave-utils";

export interface LeaveFilterState {
    search: string;
    locationId: string;
    departmentId: string;
    status: string;
    leaveType: string;
}

export type SetLeaveFilter = <K extends keyof LeaveFilterState>(
    key: K,
    value: LeaveFilterState[K],
) => void;

const INITIAL: LeaveFilterState = {
    search: "",
    locationId: "all",
    departmentId: "all",
    status: "all",
    leaveType: "all",
};

export function useLeaveFilters() {
    const [filters, setFilters] = useState<LeaveFilterState>(INITIAL);
    const [page, setPage] = useState(1);

    // Any filter change goes back to page 1
    const setFilter: SetLeaveFilter = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
        setPage(1);
    };

    const myParams = useMemo(
        () => ({
            status: filters.status !== "all" ? (filters.status as LeaveStatus) : undefined,
            leaveType:
                filters.leaveType !== "all" ? (filters.leaveType as LeaveType) : undefined,
            search: filters.search.trim() || undefined,
            page,
            pageSize: PAGE_SIZE,
        }),
        [filters.status, filters.leaveType, filters.search, page],
    );

    // Location and department only apply to the staff approvals list
    const manageParams = useMemo(
        () => ({
            ...myParams,
            locationId: filters.locationId !== "all" ? filters.locationId : undefined,
            departmentId:
                filters.departmentId !== "all" ? filters.departmentId : undefined,
        }),
        [myParams, filters.locationId, filters.departmentId],
    );

    return { filters, setFilter, page, setPage, myParams, manageParams };
}