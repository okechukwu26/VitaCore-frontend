import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { buildQueryString } from "@/lib/api/queryBuilder";
import { PaginatedDataRes } from "@/interface/http";
import type {
  Appointment,
  AppointmentQuery,
  BookAppointmentInput,
  WalkInQueueInput,
  RescheduleAppointmentInput,
  AppointmentChangeRequest,
} from "@/interface/appointment";

export type {
  Appointment,
  AppointmentQuery,
  BookAppointmentInput,
  WalkInQueueInput,
  RescheduleAppointmentInput,
  AppointmentChangeRequest,
};

const PATH = "/appointments";

export const AppointmentsApi = {
  async getPaginatedAppointments(
    query: AppointmentQuery,
  ): Promise<PaginatedDataRes<Appointment>> {
    const cleanParams: Record<string, any> = {
      page: query.page,
      limit: query.limit,
    };

    if (query.search) cleanParams.search = query.search;
    if (query.status && query.status !== "ALL")
      cleanParams.status = query.status;
    if (query.locationId && query.locationId !== "ALL")
      cleanParams.locationId = query.locationId;
    if (query.departmentId && query.departmentId !== "ALL")
      cleanParams.departmentId = query.departmentId;
    if (query.clinicianId && query.clinicianId !== "ALL")
      cleanParams.clinicianId = query.clinicianId;
    if (query.fromDate) cleanParams.fromDate = query.fromDate;
    if (query.toDate) cleanParams.toDate = query.toDate;

    const queryString = buildQueryString(cleanParams);
    const { data } = await apiClient.get(`${PATH}${queryString}`);
    return data;
  },

  async getAppointments(params?: Record<string, any>): Promise<Appointment[]> {
    const cleanParams: Record<string, any> = {};
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (
          val !== undefined &&
          val !== null &&
          val !== "" &&
          val !== "ALL"
        ) {
          cleanParams[key] = val;
        }
      });
    }
    const queryString = buildQueryString(cleanParams);
    const { data } = await apiClient.get(`${PATH}${queryString}`);
    if (data?.data?.result && Array.isArray(data.data.result)) {
      return data.data.result;
    }
    if (Array.isArray(data?.data)) {
      return data.data;
    }
    return [];
  },

  async getQueue(params?: {
    locationId?: string;
    departmentId?: string;
    status?: string;
  }): Promise<Appointment[]> {
    const cleanParams: Record<string, any> = {};
    if (params) {
      if (params.locationId && params.locationId !== "ALL") cleanParams.locationId = params.locationId;
      if (params.departmentId && params.departmentId !== "ALL") cleanParams.departmentId = params.departmentId;
      if (params.status && params.status !== "ALL") cleanParams.status = params.status;
    }
    const res = await unwrapApiResponse<any>(
      apiClient.get(`${PATH}/location/queue`, { params: cleanParams }),
    );
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.result)) return res.result;
    if (Array.isArray(res?.all)) return res.all;
    if (res?.waiting || res?.triage || res?.inProgress) {
      return [
        ...(Array.isArray(res.waiting) ? res.waiting : []),
        ...(Array.isArray(res.triage) ? res.triage : []),
        ...(Array.isArray(res.inProgress) ? res.inProgress : []),
      ];
    }
    return [];
  },

  async bookAppointment(input: BookAppointmentInput): Promise<Appointment> {
    return unwrapApiResponse<Appointment>(apiClient.post(PATH, input));
  },

  async walkInQueue(input: WalkInQueueInput): Promise<Appointment> {
    return unwrapApiResponse<Appointment>(
      apiClient.post(`${PATH}/walk-in`, input),
    );
  },

  async rescheduleAppointment(
    id: string,
    input: RescheduleAppointmentInput,
  ): Promise<Appointment> {
    return unwrapApiResponse<Appointment>(
      apiClient.patch(`${PATH}/${id}/reschedule`, input),
    );
  },

  async updateStatus(id: string, status: string): Promise<Appointment> {
    const actionByStatus: Record<string, string> = {
      CONFIRMED: "confirm",
      CHECKED_IN: "check-in",
      IN_PROGRESS: "start",
      COMPLETED: "complete",
      NO_SHOW: "no-show",
    };
    const action = actionByStatus[status];
    if (!action) throw new Error(`Unsupported appointment status: ${status}`);
    return unwrapApiResponse<Appointment>(
      apiClient.patch(`${PATH}/${id}/${action}`),
    );
  },

  async cancelAppointment(id: string, reason?: string): Promise<Appointment> {
    return unwrapApiResponse<Appointment>(
      apiClient.patch(`${PATH}/${id}/cancel`, { reason }),
    );
  },

  async getChangeRequests(id: string): Promise<AppointmentChangeRequest[]> {
    return unwrapApiResponse<AppointmentChangeRequest[]>(
      apiClient.get(`${PATH}/${id}/change-requests`),
    );
  },

  async requestAppointmentChange(
    id: string,
    input: { proposedAt: string; durationMinutes?: number; message?: string },
  ) {
    return unwrapApiResponse(
      apiClient.post(`${PATH}/${id}/change-requests`, input),
    );
  },

  async respondToChangeRequest(
    appointmentId: string,
    requestId: string,
    input: { accept: boolean; message?: string },
  ) {
    return unwrapApiResponse(
      apiClient.patch(
        `${PATH}/${appointmentId}/change-requests/${requestId}/respond`,
        input,
      ),
    );
  },
};
