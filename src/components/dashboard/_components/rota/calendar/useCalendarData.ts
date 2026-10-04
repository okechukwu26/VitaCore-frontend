import { useMemo } from "react";
import {
    useFacilityCalendarQuery,
    useMyCalendarQuery,
} from "@/hooks/query/calendar";
import {
    getQueryRange,
    groupByDate,
    type FacilityFilterState,
} from "./calendar-utils";

interface Options {
    mine: boolean;
    year: number;
    month: number;
    filters: FacilityFilterState;
}

export function useCalendarData({ mine, year, month, filters }: Options) {
    const range = useMemo(() => getQueryRange(year, month), [year, month]);

    const my = useMyCalendarQuery(range);
    const facility = useFacilityCalendarQuery({
        ...range,
        locationId: filters.locationId !== "all" ? filters.locationId : undefined,
        departmentId:
            filters.departmentId !== "all" ? filters.departmentId : undefined,
        shiftType: filters.shiftType !== "all" ? filters.shiftType : undefined,
        leaveStatus: filters.leaveStatus !== "all" ? filters.leaveStatus : undefined,
    });

    const { data, isLoading } = mine ? my : facility;

    const grouped = useMemo(() => {
        const shifts = data?.shifts ?? [];
        const leaves = data?.leaveRequests ?? [];
        const events = data?.events ?? [];
        return { shifts, leaves, events, itemsByDate: groupByDate(shifts, leaves, events) };
    }, [data]);

    return { ...grouped, summary: data?.summary, isLoading };
}