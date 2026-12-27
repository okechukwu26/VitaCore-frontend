import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { buildQueryString } from "./queryBuilder";
import { PaginatedDataRes } from "@/interface/http";
import { PatientPortalUser } from "./portal";
export interface IPatientCreateRecord {
  patient: {

    id: string;
    tenantId: string;
    medicalRecordNo: string;

    firstName: string;
    lastName: string;
    otherNames: string | null;

    email: string;
    phone: string;

    dateOfBirth: string;
    gender: string;
    sex: string;

    bloodGroup: string;
    genotype: string;

    maritalStatus: string | null;
    religion: string | null;
    nationality: string | null;
    language: string | null;

    address: string;
    addressLine1?: string;
    addressLine2?: string;
    city: string | null;
    stateProvince: string | null;
    country: string | null;
    postalCode: string | null;

    patientImage: string | null;

    status: PatientStatus;
    patientAccount: PatientPortalUser;
    primaryLocation: PrimaryLocation;

    registeredByMembership: RegisteredByMembership;

    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
  }
}
export interface PatientRecord {
  id: string;
  tenantId: string;
  medicalRecordNo: string;

  firstName: string;
  lastName: string;
  otherNames: string | null;

  email: string;
  phone: string;

  dateOfBirth: string;
  gender: string;
  sex: string;

  bloodGroup: string;
  genotype: string;

  maritalStatus: string | null;
  religion: string | null;
  nationality: string | null;
  language: string | null;

  address: string;
  addressLine1?: string;
  addressLine2?: string;
  city: string | null;
  stateProvince: string | null;
  country: string | null;
  postalCode: string | null;

  patientImage: string | null;

  status: PatientStatus;
  patientAccount: PatientPortalUser;
  primaryLocation: PrimaryLocation;

  registeredByMembership: RegisteredByMembership;

  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreatePatientInput {
  firstName: string;
  lastName: string;
  otherNames?: string;
  dateOfBirth?: string;
  sex?: "MALE" | "FEMALE" | "INTERSEX" | "UNKNOWN";
  gender?: "MALE" | "FEMALE" | "OTHER" | "UNKNOWN";
  maritalStatus?: string;
  bloodGroup?: string;
  genotype?: string;
  email?: string;
  phone?: string;
  address?: string;
  country?: string;
  stateProvince?: string;
  city?: string;
  postalCode?: string;
  nationality?: string;
  language?: string;
  religion?: string;
  patientImage?: string;
  primaryLocationId?: string;
}

export type PatientStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "DECEASED"
  | "TRANSFERRED_OUT";

interface PrimaryLocation {
  id: string;
  name: string;
  code: string;
  email: string;

  addressLine1: string;
  addressLine2: string;

  city: LocationCity;
  state: LocationState;
  country: LocationCountry;

  createdAt: string;
}

interface LocationCity {
  id: string;
  name: string;
  normalizedName: string;
  code?: string;
  stateId: string;
  createdAt: string;
}

interface LocationState {
  id: string;
  name: string;
  normalizedName: string;
  isoCode: string;
  countryId: string;
  createdAt: string;
}

interface LocationCountry {
  id: string;
  name: string;
  normalizedName: string;
  isoCode: string;
  createdAt: string;
}

interface RegisteredByMembership {
  id: string;
  registeredByMembershipId: string;

  user: RegisteredByUser;
}

interface RegisteredByUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface PatientAppointment {
  id: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  room: string;
  status: string;
  scheduledAt: string;
  durationMinutes: number;
  reason?: string;
  pendingChangeRequest?: {
    id: string;
    proposedBy: "PATIENT" | "CLINICIAN";
    proposedAt: string;
    durationMinutes: number;
    message?: string;
  };
}

export interface PatientPrescription {
  id: string;
  name: string;
  dosage: string;
  doctor: string;
  status: "ACTIVE" | "DISPENSED" | "COMPLETED";
  refills: number;
}

export interface PatientLabReport {
  id: string;
  test: string;
  date: string;
  doctor: string;
  result: string;
}

export interface PatientPortalProfile {
  id: string;
  medicalRecordNo: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  tenantId: string;
  bloodGroup: string | null;
  genotype: string | null;
  status: string;
}

export interface PatientBillingSummary {
  amountDue: number;
  invoiceCount: number;
  currency: string;
}
const PATH = "/patients";

export const PatientApi = {
  async getPortalProfile(): Promise<PatientPortalProfile> {
    return unwrapApiResponse(apiClient.get("/patient-portal/me"));
  },

  async getBillingSummary(): Promise<PatientBillingSummary> {
    return unwrapApiResponse(apiClient.get("/patient-portal/billing-summary"));
  },
  async getPatients(params?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<PatientRecord[]> {
    const res = await unwrapApiResponse<any>(
      apiClient.get(`${PATH}`, { params: { limit: 100, ...params } }),
    );
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.result)) return res.result;
    if (Array.isArray(res?.data)) return res.data;
    return [];
  },

  async getPatientById(id: string): Promise<PatientRecord> {
    return unwrapApiResponse<PatientRecord>(apiClient.get(`${PATH}/${id}`));
  },
  async getPaginatedPatients(
    query: any,
  ): Promise<PaginatedDataRes<PatientRecord>> {
    const queryString = buildQueryString(query);

    const { data } = await apiClient.get(`${PATH}${queryString}`);
    return data;
  },

  async createPatient(input: CreatePatientInput): Promise<IPatientCreateRecord> {
    return unwrapApiResponse<IPatientCreateRecord>(apiClient.post(`${PATH}`, input));
  },

  async updatePatient(
    id: string,
    input: Partial<PatientRecord>,
  ): Promise<PatientRecord> {
    return unwrapApiResponse<PatientRecord>(
      apiClient.patch(`${PATH}/${id}`, input),
    );
  },

  async changePatientStatus(
    id: string,
    status: Exclude<PatientStatus, "TRANSFERRED_OUT">,
  ): Promise<PatientRecord> {
    return unwrapApiResponse<PatientRecord>(
      apiClient.patch(`${PATH}/${id}/status`, { status }),
    );
  },

  async deletePatient(id: string): Promise<{ success: boolean }> {
    return unwrapApiResponse<{ success: boolean }>(
      apiClient.delete(`${PATH}/${id}`),
    );
  },

  async getPatientAppointments(
    patientId?: string,
  ): Promise<PatientAppointment[]> {
    const appointments = await unwrapApiResponse<any[]>(
      apiClient.get(
        patientId ? `${PATH}/${patientId}/appointments` : "/patient-portal/appointments",
      ),
    );
    return appointments.map((appointment) => {
      const scheduledAt = new Date(appointment.scheduledAt);
      return {
        id: appointment.id,
        doctor: appointment.clinician
          ? appointment.clinician.firstName.toLowerCase().startsWith("dr")
            ? `${appointment.clinician.firstName} ${appointment.clinician.lastName}`
            : `Dr. ${appointment.clinician.firstName} ${appointment.clinician.lastName}`
          : "Awaiting clinician assignment",
        specialty: appointment.department?.name || "General consultation",
        date: scheduledAt.toLocaleDateString(undefined, {
          weekday: "long", month: "short", day: "numeric", year: "numeric",
        }),
        time: scheduledAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        status: appointment.status,
        room: appointment.location?.name || "Clinic location to be confirmed",
        scheduledAt: appointment.scheduledAt,
        durationMinutes: appointment.durationMinutes,
        reason: appointment.reason || undefined,
        pendingChangeRequest: appointment.changeRequests?.[0]
          ? {
            ...appointment.changeRequests[0],
            message: appointment.changeRequests[0].message || undefined,
          }
          : undefined,
      };
    });
  },

  async requestAppointmentChange(
    appointmentId: string,
    input: { proposedAt: string; durationMinutes?: number; message?: string },
  ) {
    return unwrapApiResponse(
      apiClient.post(`/patient-portal/appointments/${appointmentId}/change-requests`, input),
    );
  },

  async cancelPortalAppointment(appointmentId: string, reason?: string) {
    return unwrapApiResponse(
      apiClient.patch(`/patient-portal/appointments/${appointmentId}/cancel`, { reason }),
    );
  },

  async respondToAppointmentChange(
    appointmentId: string,
    requestId: string,
    input: { accept: boolean; message?: string },
  ) {
    return unwrapApiResponse(
      apiClient.patch(
        `/patient-portal/appointments/${appointmentId}/change-requests/${requestId}/respond`,
        input,
      ),
    );
  },

  async getPatientPrescriptions(
    patientId?: string,
  ): Promise<PatientPrescription[]> {
    const prescriptions = await unwrapApiResponse<any[]>(
      apiClient.get(
        patientId ? `${PATH}/${patientId}/prescriptions` : "/patient-portal/prescriptions",
      ),
    );
    return prescriptions.flatMap((prescription) =>
      prescription.items.map((item: any) => ({
        id: item.id,
        name: item.medicationName,
        dosage: [item.dosage, item.frequency, item.durationDays ? `${item.durationDays} days` : ""]
          .filter(Boolean)
          .join(" • "),
        doctor: prescription.prescribedBy
          ? `Dr. ${prescription.prescribedBy.firstName} ${prescription.prescribedBy.lastName}`
          : "Your care team",
        status: prescription.status,
        refills: 0,
      })),
    );
  },

  async getPatientLabResults(patientId?: string): Promise<PatientLabReport[]> {
    const orders = await unwrapApiResponse<any[]>(
      apiClient.get(
        patientId ? `${PATH}/${patientId}/lab-results` : "/patient-portal/lab-results",
      ),
    );
    return orders.flatMap((order) =>
      order.items.map((item: any) => ({
        id: item.id,
        test: item.labTestCatalog.name,
        date: new Date(item.reportedAt || order.createdAt).toLocaleDateString(),
        doctor: order.orderedBy
          ? `Dr. ${order.orderedBy.firstName} ${order.orderedBy.lastName}`
          : "Your care team",
        result: item.result || item.resultValue || "Result available",
      })),
    );
  },

  async getPatientPrivacy(): Promise<{
    consents: Array<{
      id: string;
      purpose: string;
      scope: string;
      status: string;
      grantedAt: string;
    }>;
    requests: Array<{
      id: string;
      type: string;
      status: string;
      details: string | null;
      dueAt: string;
      createdAt: string;
    }>;
  }> {
    return unwrapApiResponse(apiClient.get("/patient-portal/privacy"));
  },

  async submitPatientDsr(input: {
    type: "ACCESS" | "RECTIFICATION" | "RESTRICTION" | "ERASURE";
    details?: string;
  }) {
    return unwrapApiResponse(
      apiClient.post("/patient-portal/privacy/dsr", input),
    );
  },
};
