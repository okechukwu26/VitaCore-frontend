// src/lib/api/calendar.ts
import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { ShiftStatus } from "./shift";
import { LeaveType, LeaveStatus } from "./leave";
import { ShiftType } from "./rota";

export interface CalendarShiftItem {
  id: string;
  itemType: "SHIFT";
  staffName?: string;
  staffEmail?: string;
  userId?: string;
  membershipId?: string;
  title: string;
  shiftType: ShiftType;
  status: ShiftStatus;
  date: string;
  startsAt: string;
  endsAt: string;
  role?: string | null;
  wardOrLocation?: string | null;
  departmentId?: string | null;
  departmentName?: string;
  locationId?: string | null;
  locationName?: string;
  color: string;
  isExtraShift?: boolean;
  isOpen?: boolean;
  attendance?: {
    id: string;
    status: string;
    clockInTime?: string | null;
    clockOutTime?: string | null;
    totalSeconds?: number | null;
    totalBreakSeconds?: number | null;
    eodReport?: { id: string; reviewStatus: string } | null;
  } | null;
}

export interface CalendarLeaveItem {
  id: string;
  itemType: "LEAVE";
  staffName?: string;
  staffEmail?: string;
  userId?: string;
  membershipId?: string;
  title: string;
  leaveType: LeaveType;
  status: LeaveStatus;
  startDate: string;
  endDate: string;
  daysCount: number;
  reason?: string | null;
  reviewNote?: string | null;
  reviewedByName?: string;
  departmentId?: string | null;
  departmentName?: string;
  locationId?: string | null;
  locationName?: string;
  color: string;
}

export interface CalendarEventItem {
  id: string;
  itemType: "EVENT";
  title: string;
  eventType?: string;
  description?: string | null;
  startsAt: string;
  endsAt: string;
  durationMinutes?: number | null;
  locationName?: string;
  departmentName?: string;
  color: string;
}

export interface MyCalendarResponse {
  shifts: CalendarShiftItem[];
  leaveRequests: CalendarLeaveItem[];
  events: CalendarEventItem[];
  summary: {
    totalShifts: number;
    scheduledShifts: number;
    completedShifts: number;
    leaveRequestsCount: number;
    approvedLeaveDays: number;
    pendingLeaveDays: number;
  };
}

export interface FacilityCalendarResponse {
  shifts: CalendarShiftItem[];
  leaveRequests: CalendarLeaveItem[];
  events: CalendarEventItem[];
  summary: {
    totalShifts: number;
    totalLeaves: number;
    activeLeavesNow: number;
    totalEvents: number;
  };
}

export interface CalendarFilterParams {
  startDate?: string;
  endDate?: string;
  locationId?: string;
  departmentId?: string;
  shiftType?: string;
  status?: string;
  leaveStatus?: string;
  membershipId?: string;
}

export const CalendarApi = {
  async getMyCalendar(
    params?: CalendarFilterParams,
  ): Promise<MyCalendarResponse> {
    const qs = new URLSearchParams();
    if (params?.startDate) qs.set("startDate", params.startDate);
    if (params?.endDate) qs.set("endDate", params.endDate);
    if (params?.membershipId) qs.set("membershipId", params.membershipId);

    const query = qs.toString() ? `?${qs.toString()}` : "";
    return unwrapApiResponse<MyCalendarResponse>(
      apiClient.get(`/calendar/my-calendar${query}`),
    );
  },

  async getFacilityCalendar(
    params?: CalendarFilterParams,
  ): Promise<FacilityCalendarResponse> {
    const qs = new URLSearchParams();
    if (params?.startDate) qs.set("startDate", params.startDate);
    if (params?.endDate) qs.set("endDate", params.endDate);
    if (params?.locationId && params.locationId !== "all")
      qs.set("locationId", params.locationId);
    if (params?.departmentId && params.departmentId !== "all")
      qs.set("departmentId", params.departmentId);
    if (params?.shiftType && params.shiftType !== "all")
      qs.set("shiftType", params.shiftType);
    if (params?.status && params.status !== "all")
      qs.set("status", params.status);
    if (params?.leaveStatus && params.leaveStatus !== "all")
      qs.set("leaveStatus", params.leaveStatus);

    const query = qs.toString() ? `?${qs.toString()}` : "";
    return unwrapApiResponse<FacilityCalendarResponse>(
      apiClient.get(`/calendar/facility${query}`),
    );
  },
};
