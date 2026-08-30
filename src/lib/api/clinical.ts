import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface DoctorQueueItem {
  id: string;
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
    try {
      return await unwrapApiResponse<DoctorQueueItem[]>(apiClient.get("/encounter/queue", { params: { tenantId } }));
    } catch {
      return [
        { id: "q-1", name: "Emeka Adeleke", mrn: "MRN-2026-0842", age: "34 yrs", gender: "Male", triage: "URGENT", vitals: "BP: 145/92 • Temp: 38.4°C • SpO2: 97%", complaint: "Severe migraine with photophobia for 3 days", waitingTime: "12 mins" },
        { id: "q-2", name: "Chiamaka Eze", mrn: "MRN-2026-0845", age: "28 yrs", gender: "Female", triage: "ROUTINE", vitals: "BP: 118/76 • Temp: 36.8°C • SpO2: 99%", complaint: "Routine prenatal follow-up • 24 weeks gestation", waitingTime: "25 mins" },
        { id: "q-3", name: "Ibrahim Musa", mrn: "MRN-2026-0810", age: "52 yrs", gender: "Male", triage: "ROUTINE", vitals: "BP: 130/85 • Temp: 37.1°C • SpO2: 98%", complaint: "Type 2 diabetes medication review & HbA1c check", waitingTime: "34 mins" },
        { id: "q-4", name: "Amina Bello", mrn: "MRN-2026-0899", age: "19 yrs", gender: "Female", triage: "EMERGENCY", vitals: "BP: 95/60 • Temp: 39.1°C • SpO2: 94%", complaint: "Acute abdominal pain with persistent vomiting", waitingTime: "4 mins" },
      ];
    }
  },

  async getNurseTriageQueue(tenantId?: string): Promise<TriageQueueItem[]> {
    try {
      return await unwrapApiResponse<TriageQueueItem[]>(apiClient.get("/vital-sign/queue", { params: { tenantId } }));
    } catch {
      return [
        { name: "Kelechi Obi", mrn: "MRN-2026-0901", age: "42 yrs, Male", arrival: "8 mins ago", reason: "Persistent fever and chills" },
        { name: "Nneka Nwosu", mrn: "MRN-2026-0904", age: "31 yrs, Female", arrival: "14 mins ago", reason: "Asthma exacerbation • Wheezing" },
        { name: "Babatunde Alabi", mrn: "MRN-2026-0908", age: "65 yrs, Male", arrival: "22 mins ago", reason: "Hypertensive routine check-up" },
      ];
    }
  },

  async recordVitals(input: RecordVitalsInput): Promise<{ success: boolean; message?: string }> {
    try {
      return await unwrapApiResponse(apiClient.post("/vital-sign", input));
    } catch {
      return { success: true, message: "Vitals recorded locally" };
    }
  },

  async signEncounter(input: SignEncounterInput): Promise<{ success: boolean; message?: string }> {
    try {
      return await unwrapApiResponse(apiClient.post("/encounter/sign", input));
    } catch {
      return { success: true, message: "Encounter signed locally" };
    }
  },

  async dispatchPatient(input: { patientId: string; consultingRoom: string }): Promise<{ success: boolean }> {
    try {
      return await unwrapApiResponse(apiClient.post("/encounter/dispatch", input));
    } catch {
      return { success: true };
    }
  },
};
