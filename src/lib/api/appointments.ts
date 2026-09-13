import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface Appointment {
  id: string;
  patientId: string;
  patient?: {
    id: string;
    firstName: string;
    lastName: string;
    medicalRecordNo: string;
    phone?: string;
  };
  locationId: string;
  location?: { id: string; name: string };
  departmentId?: string;
  department?: { id: string; name: string };
  clinicianId?: string;
  clinician?: { id: string; firstName: string; lastName: string };
  status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  reason?: string;
  scheduledAt: string;
  durationMinutes: number;
  notes?: string;
  queueNumber?: string;
}

export interface BookAppointmentInput {
  patientId: string;
  locationId: string;
  departmentId?: string;
  clinicianId?: string;
  reason?: string;
  scheduledAt: string;
  durationMinutes?: number;
  notes?: string;
}

export interface WalkInQueueInput {
  patientId: string;
  locationId: string;
  departmentId?: string;
  clinicianId?: string;
  reason?: string;
}

export const AppointmentsApi = {
  async getAppointments(params?: {
    locationId?: string;
    departmentId?: string;
    clinicianId?: string;
    status?: string;
    from?: string;
    to?: string;
  }): Promise<Appointment[]> {
    try {
      const res = await unwrapApiResponse<any>(apiClient.get("/appointments", { params }));
      return Array.isArray(res) ? res : res.data || [];
    } catch {
      return [];
    }
  },

  async getQueue(params?: { locationId?: string; departmentId?: string; status?: string }): Promise<Appointment[]> {
    try {
      const res = await unwrapApiResponse<any>(apiClient.get("/appointments/queue", { params }));
      return Array.isArray(res) ? res : res.data || [];
    } catch {
      return [];
    }
  },

  async bookAppointment(input: BookAppointmentInput): Promise<Appointment> {
    return unwrapApiResponse<Appointment>(apiClient.post("/appointments", input));
  },

  async walkInQueue(input: WalkInQueueInput): Promise<Appointment> {
    return unwrapApiResponse<Appointment>(apiClient.post("/appointments/walk-in", input));
  },

  async rescheduleAppointment(id: string, input: { scheduledAt: string; durationMinutes?: number }): Promise<Appointment> {
    return unwrapApiResponse<Appointment>(apiClient.patch(`/appointments/${id}/reschedule`, input));
  },

  async updateStatus(id: string, status: string): Promise<Appointment> {
    return unwrapApiResponse<Appointment>(apiClient.patch(`/appointments/${id}/status`, { status }));
  },

  async cancelAppointment(id: string, reason?: string): Promise<Appointment> {
    return unwrapApiResponse<Appointment>(apiClient.patch(`/appointments/${id}/cancel`, { cancellationReason: reason }));
  },
};
