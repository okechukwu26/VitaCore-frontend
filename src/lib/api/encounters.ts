import { apiClient, unwrapApiResponse } from "@/lib/api/client";
import { buildQueryString } from "@/lib/api/queryBuilder";
import type {
  Encounter,
  StartEncounterInput,
  UpdateEncounterNotesInput,
  RecordEncounterVitalsInput,
  RecordEncounterDiagnosisInput,
  VitalSignRecord,
  DiagnosisRecord,
  GetEncountersQuery,
  EncountersListResponse,
} from "@/interface/encounter";

const PATH = "/encounters";

export const EncountersApi = {
  async getEncounters(
    query?: GetEncountersQuery
  ): Promise<EncountersListResponse> {
    const cleanParams: Record<string, any> = {};
    if (query) {
      if (query.page) cleanParams.page = query.page;
      if (query.limit) cleanParams.limit = query.limit;
      if (query.status && query.status !== "ALL") cleanParams.status = query.status;
      if (query.type && query.type !== "ALL") cleanParams.type = query.type;
      if (query.clinicianId && query.clinicianId !== "ALL") cleanParams.clinicianId = query.clinicianId;
      if (query.departmentId && query.departmentId !== "ALL") cleanParams.departmentId = query.departmentId;
      if (query.locationId && query.locationId !== "ALL") cleanParams.locationId = query.locationId;
      if (query.search?.trim()) cleanParams.search = query.search.trim();
    }
    const queryString = buildQueryString(cleanParams);
    const res = await unwrapApiResponse<any>(
      apiClient.get(`${PATH}${queryString}`)
    );
    if (Array.isArray(res)) {
      return { items: res, total: res.length, totalPages: 1 };
    }
    if (res && Array.isArray(res.data)) {
      return {
        items: res.data,
        total: res.meta?.total ?? res.total ?? res.data.length,
        totalPages: res.meta?.totalPages ?? res.totalPages ?? 1,
      };
    }
    if (res && Array.isArray(res.result)) {
      return {
        items: res.result,
        total: res.totalInDb ?? res.total ?? res.result.length,
        totalPages: res.totalPages ?? 1,
      };
    }
    if (res && Array.isArray(res.items)) {
      return {
        items: res.items,
        total: res.total ?? res.items.length,
        totalPages: res.totalPages ?? 1,
      };
    }
    return { items: [], total: 0, totalPages: 1 };
  },

  async startEncounter(input: StartEncounterInput): Promise<Encounter> {
    return unwrapApiResponse<Encounter>(apiClient.post(PATH, input));
  },

  async getEncounter(id: string): Promise<Encounter> {
    const res = await unwrapApiResponse<any>(apiClient.get(`${PATH}/${id}`));
    if (res && res.encounter) {
      return {
        ...res.encounter,
        vitalSigns: res.vitalSigns || res.encounter.vitalSigns || [],
        diagnoses: res.diagnoses || res.encounter.diagnoses || [],
      };
    }
    return res;
  },

  async getEncounterByAppointmentId(appointmentId: string): Promise<Encounter | null> {
    try {
      const res = await unwrapApiResponse<any>(
        apiClient.get(`${PATH}/appointment/${appointmentId}`)
      );
      if (!res) return null;
      if (res.encounter) {
        return {
          ...res.encounter,
          vitalSigns: res.vitalSigns || res.encounter.vitalSigns || [],
          diagnoses: res.diagnoses || res.encounter.diagnoses || [],
        };
      }
      return res;
    } catch {
      return null;
    }
  },

  async getPatientEncounters(patientId: string): Promise<Encounter[]> {
    return unwrapApiResponse<Encounter[]>(
      apiClient.get(`${PATH}/patient/${patientId}`)
    );
  },

  async updateNotes(
    id: string,
    input: UpdateEncounterNotesInput
  ): Promise<Encounter> {
    return unwrapApiResponse<Encounter>(
      apiClient.patch(`${PATH}/${id}/notes`, input)
    );
  },

  async closeEncounter(id: string): Promise<Encounter> {
    return unwrapApiResponse<Encounter>(
      apiClient.patch(`${PATH}/${id}/close`)
    );
  },

  async recordVitals(
    encounterId: string,
    input: RecordEncounterVitalsInput
  ): Promise<any> {
    const payload: Record<string, any> = {};
    if (input.patientId) payload.patientId = input.patientId;
    if (input.temperature !== undefined) payload.temperature = input.temperature;
    const pulse = input.pulse ?? input.heartRate;
    if (pulse !== undefined) payload.pulse = pulse;
    const respiration = input.respiration ?? input.respiratoryRate;
    if (respiration !== undefined) payload.respiration = respiration;
    const systolic = input.systolic ?? input.systolicBp;
    if (systolic !== undefined) payload.systolic = systolic;
    const diastolic = input.diastolic ?? input.diastolicBp;
    if (diastolic !== undefined) payload.diastolic = diastolic;
    const spo2 = input.spo2 ?? input.oxygenSaturation;
    if (spo2 !== undefined) payload.spo2 = spo2;
    if (input.weightKg !== undefined) payload.weightKg = input.weightKg;
    if (input.heightCm !== undefined) payload.heightCm = input.heightCm;

    return unwrapApiResponse(
      apiClient.post(`${PATH}/${encounterId}/vitals`, payload)
    );
  },

  async getVitals(encounterId: string): Promise<VitalSignRecord[]> {
    return unwrapApiResponse<VitalSignRecord[]>(
      apiClient.get(`${PATH}/${encounterId}/vitals`)
    );
  },

  async recordDiagnosis(
    encounterId: string,
    input: RecordEncounterDiagnosisInput
  ): Promise<any> {
    const payload = {
      name: input.name ?? input.diagnosisName ?? "",
      code: input.code ?? input.diagnosisCode,
      notes: input.notes,
      isPrimary: input.isPrimary ?? false,
      type: input.type ?? "PROVISIONAL",
    };
    return unwrapApiResponse(
      apiClient.post(`${PATH}/${encounterId}/diagnoses`, payload)
    );
  },

  async getDiagnoses(encounterId: string): Promise<DiagnosisRecord[]> {
    return unwrapApiResponse<DiagnosisRecord[]>(
      apiClient.get(`${PATH}/${encounterId}/diagnoses`)
    );
  },
};
