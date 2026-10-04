// src/hooks/query/leave.ts
import { useQuery } from "@tanstack/react-query";
import {
  LeaveApi,
  LeaveFilterParams,
  PaginatedLeaveRequests,
  LeaveRequestRecord,
} from "@/lib/api/leave";

export const leaveQueryKeys = {
  all: ["leave"] as const,
  lists: () => [...leaveQueryKeys.all, "list"] as const,
  list: (params?: LeaveFilterParams) =>
    [...leaveQueryKeys.lists(), params] as const,
  myRequests: (params?: LeaveFilterParams) =>
    [...leaveQueryKeys.all, "my-requests", params] as const,
  detail: (id: string) => [...leaveQueryKeys.all, "detail", id] as const,
};

export function useLeaveRequestsQuery(params?: LeaveFilterParams) {
  return useQuery<PaginatedLeaveRequests>({
    queryKey: leaveQueryKeys.list(params),
    queryFn: () => LeaveApi.getLeaveRequests(params),
  });
}

export function useMyLeaveRequestsQuery(params?: LeaveFilterParams) {
  return useQuery<PaginatedLeaveRequests>({
    queryKey: leaveQueryKeys.myRequests(params),
    queryFn: () => LeaveApi.getMyLeaveRequests(params),
  });
}

export function useLeaveRequestByIdQuery(id: string) {
  return useQuery<LeaveRequestRecord>({
    queryKey: leaveQueryKeys.detail(id),
    queryFn: () => LeaveApi.getLeaveRequestById(id),
    enabled: Boolean(id),
  });
}
