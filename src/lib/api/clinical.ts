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
  id?: string;
  patientId?: string;
  appointmentId?: string;
  encounterId?: string;
  name: string;
  mrn: string;
  age: string;
  gender?: string;
  queueNumber?: number | string;
  arrival: string;
  reason: string;
  locationId?: string;
  departmentId?: string;
}

export interface RecordVitalsInput {
  encounterId?: string;
  patientId?: string;
  appointmentId?: string;
  mrn?: string;
  systolic: string | number;
  diastolic: string | number;
  heartRate: string | number;
  temperature: string | number;
  spO2: string | number;
  respiratoryRate: string | number;
  weightKg?: string | number;
  heightCm?: string | number;
  painScore?: string | number;
  triageCategory?: string;
  notes?: string;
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
    const list = Array.isArray(res)
      ? res
      : Array.isArray(res?.triage) && res.triage.length > 0
      ? res.triage
      : Array.isArray(res?.waiting) && res.waiting.length > 0
      ? res.waiting
      : Array.isArray(res?.result)
      ? res.result
      : Array.isArray(res?.all)
      ? res.all
      : [];

    return list.map((item: any) => ({
      id: item.id,
      patientId: item.patientId || item.patient?.id,
      appointmentId: item.id,
      name:
        `${item.patient?.firstName ?? ""} ${item.patient?.lastName ?? ""}`.trim() ||
        item.name ||
        "Patient",
      mrn: item.patient?.medicalRecordNo || item.mrn || "N/A",
      age: item.patient?.dateOfBirth
        ? `${new Date().getFullYear() - new Date(item.patient.dateOfBirth).getFullYear()} yrs`
        : "Adult",
      gender: item.patient?.gender || "Unknown",
      queueNumber: item.queueNumber || undefined,
      arrival: item.checkInAt
        ? new Date(item.checkInAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : item.scheduledAt
        ? new Date(item.scheduledAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Today",
      reason: item.reason || "General Consult / Triage",
      locationId: item.locationId,
      departmentId: item.departmentId,
    }));
  },

  async getTenantVitals(params?: { page?: number; limit?: number }): Promise<any[]> {
    const res = await unwrapApiResponse<any>(
      apiClient.get("/encounters/vitals", { params }),
    );
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.items)) return res.items;
    if (Array.isArray(res?.data)) return res.data;
    return [];
  },

  async recordVitals(
    input: RecordVitalsInput,
  ): Promise<{ success: boolean; message?: string; data?: any }> {
    const { encounterId, patientId, appointmentId, heartRate, respiratoryRate, spO2, ...rest } = input;
    const targetId = encounterId || patientId;
    if (!targetId) {
      throw new Error("An active encounter or patient ID is required to record vital signs");
    }

    const payload: Record<string, any> = {
      patientId: patientId || undefined,
      encounterId: encounterId || undefined,
      pulse: heartRate !== "" && heartRate !== undefined ? Number(heartRate) : undefined,
      respiration: respiratoryRate !== "" && respiratoryRate !== undefined ? Number(respiratoryRate) : undefined,
      spo2: spO2 !== "" && spO2 !== undefined ? Number(spO2) : undefined,
      systolic: rest.systolic !== "" && rest.systolic !== undefined ? Number(rest.systolic) : undefined,
      diastolic: rest.diastolic !== "" && rest.diastolic !== undefined ? Number(rest.diastolic) : undefined,
      temperature: rest.temperature !== "" && rest.temperature !== undefined ? Number(rest.temperature) : undefined,
      weightKg: rest.weightKg !== "" && rest.weightKg !== undefined ? Number(rest.weightKg) : undefined,
      heightCm: rest.heightCm !== "" && rest.heightCm !== undefined ? Number(rest.heightCm) : undefined,
      painScore: rest.painScore !== "" && rest.painScore !== undefined ? Number(rest.painScore) : undefined,
      triageCategory: rest.triageCategory || undefined,
      notes: rest.notes || undefined,
    };

    const res = await unwrapApiResponse<any>(
      apiClient.post(`/encounters/${targetId}/vitals`, payload),
    );

    // If an appointmentId was attached, advance its status to IN_PROGRESS
    if (appointmentId) {
      try {
        await apiClient.patch(`/appointments/${appointmentId}/start`);
      } catch (err) {
        // Non-fatal if already started
        console.warn("Appointment start transition notice:", err);
      }
    }

    return { success: true, message: "Vital signs recorded successfully", data: res };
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
