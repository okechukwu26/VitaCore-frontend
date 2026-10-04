// src/hooks/query/calendar.ts
import { useQuery } from "@tanstack/react-query";
import {
  CalendarApi,
  CalendarFilterParams,
  FacilityCalendarResponse,
  MyCalendarResponse,
} from "@/lib/api/calendar";

export const calendarQueryKeys = {
  all: ["calendar"] as const,
  mine: (params?: CalendarFilterParams) =>
    [...calendarQueryKeys.all, "mine", params] as const,
  facility: (params?: CalendarFilterParams) =>
    [...calendarQueryKeys.all, "facility", params] as const,
};

export function useMyCalendarQuery(params?: CalendarFilterParams) {
  return useQuery<MyCalendarResponse>({
    queryKey: calendarQueryKeys.mine(params),
    queryFn: () => CalendarApi.getMyCalendar(params),
  });
}

export function useFacilityCalendarQuery(params?: CalendarFilterParams) {
  return useQuery<FacilityCalendarResponse>({
    queryKey: calendarQueryKeys.facility(params),
    queryFn: () => CalendarApi.getFacilityCalendar(params),
  });
}
