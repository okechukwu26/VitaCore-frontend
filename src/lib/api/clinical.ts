import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface DoctorQueueItem {
  id: string;
  patientId?: string;
  appointmentId?: string;
  name: string;
  mrn: string;
  age: string;
  gender: string;
  triage: "ROUTINE" | "URGENT" | "EMERGENCY";
  vitals: string;
  complaint: string;
  waitingTime: string;
}

export interface TriageQueueItem {
  name: string;
  mrn: string;
  age: string;
  arrival: string;
  reason: string;
}

export interface RecordVitalsInput {
  encounterId?: string;
  patientId?: string;
  mrn?: string;
  systolic: string;
  diastolic: string;
  heartRate: string;
  temperature: string;
  spO2: string;
  respiratoryRate: string;
  painScore: string;
  triageCategory: string;
}

export interface SignEncounterInput {
  encounterId?: string;
  patientId?: string;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export const ClinicalApi = {
  async getDoctorQueue(tenantId?: string): Promise<DoctorQueueItem[]> {
    const res = await unwrapApiResponse<any>(
      apiClient.get("/encounters", { params: { tenantId } }),
    );
    const list = Array.isArray(res) ? res : res?.result || res?.data || [];
    return list.map((item: any) => {
      const v = item.vitalSigns?.[0];
      const vitalsText = v
        ? `BP: ${v.systolicBp || v.systolic || 120}/${v.diastolicBp || v.diastolic || 80} • Temp: ${v.temperature || 37}°C`
        : "Vitals Pending";

      return {
        id: item.id || item.patientId,
        patientId: item.patientId || item.patient?.id,
        appointmentId: item.appointmentId || item.appointment?.id,
        name:
          `${item.patient?.firstName ?? ""} ${item.patient?.lastName ?? ""}`.trim() ||
          item.name ||
          "Patient",
        mrn: item.patient?.medicalRecordNo || item.mrn || "N/A",
        age: item.patient?.dateOfBirth
          ? `${new Date().getFullYear() - new Date(item.patient.dateOfBirth).getFullYear()} yrs`
          : "Adult",
        gender: item.patient?.gender || "Unknown",
        triage: (item.type === "EMERGENCY" ? "EMERGENCY" : "ROUTINE") as any,
        vitals: vitalsText,
        complaint: item.chiefComplaint || item.reason || "General Consult",
        waitingTime: item.startedAt
          ? new Date(item.startedAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Live",
      };
    });
  },

  async getNurseTriageQueue(tenantId?: string): Promise<TriageQueueItem[]> {
    const res = await unwrapApiResponse<any>(
      apiClient.get("/appointments/location/queue", { params: { tenantId } }),
    );
    const list = Array.isArray(res) ? res : res?.result || res?.waiting || [];
    return list.map((item: any) => ({
      name:
        `${item.patient?.firstName ?? ""} ${item.patient?.lastName ?? ""}`.trim() ||
        "Patient",
      mrn: item.patient?.medicalRecordNo || "N/A",
      age: item.patient?.dateOfBirth
        ? `${new Date().getFullYear() - new Date(item.patient.dateOfBirth).getFullYear()} yrs`
        : "Adult",
      arrival: item.checkInAt
        ? new Date(item.checkInAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Today",
      reason: item.reason || "Triage",
    }));
  },

  async recordVitals(
    input: RecordVitalsInput,
  ): Promise<{ success: boolean; message?: string }> {
    const { encounterId, heartRate, respiratoryRate, spO2, ...rest } = input;
    if (!encounterId) {
      throw new Error("An active encounter is required to record vital signs");
    }
    return unwrapApiResponse(
      apiClient.post(`/encounters/${encounterId}/vitals`, {
        ...rest,
        pulse: heartRate,
        respiration: respiratoryRate,
        spo2: spO2,
      }),
    );
  },

  async signEncounter(
    input: SignEncounterInput,
  ): Promise<{ success: boolean; message?: string }> {
    if (input.encounterId) {
      await unwrapApiResponse(
        apiClient.patch(`/encounters/${input.encounterId}/notes`, {
          assessment: input.assessment,
          plan: input.plan,
          history: input.subjective,
          examinationNotes: input.objective,
        }),
      );
      return unwrapApiResponse(
        apiClient.patch(`/encounters/${input.encounterId}/close`),
      );
    }
    return unwrapApiResponse(apiClient.post("/encounters", input));
  },

  async dispatchPatient(input: {
    patientId: string;
    consultingRoom: string;
  }): Promise<{ success: boolean }> {
    return unwrapApiResponse(apiClient.post("/encounters/dispatch", input));
  },
};
