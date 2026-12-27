"use client";

import { useState, useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  Heart,
  HeartPulse,
  Info,
  Loader2,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldAlert,
  Stethoscope,
  Thermometer,
  User,
  Users,
  X,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useAuthStore } from "@/stores/auth-store";
import { useTenantSettingsQuery } from "@/hooks/query/operations";
import { TenantLogo } from "@/components/shared/tenant-logo";
import {
  useNurseTriageQueueQuery,
  useTenantVitalsQuery,
  clinicalQueryKeys,
} from "@/hooks/query/clinical";
import { useQueueQuery, appointmentQueryKeys } from "@/hooks/query/appointments";
import { useEncountersQuery, encounterQueryKeys } from "@/hooks/query/encounters";
import { useGetPaginatedPatients } from "@/hooks/query/patient";
import { useRecordVitalsMutation } from "@/hooks/mutation/clinical";
import type { TriageQueueItem } from "@/lib/api/clinical";
import type { Encounter } from "@/interface/encounter";

// Helper: BP Category
function getBpCategory(systolic?: number | null, diastolic?: number | null) {
  if (!systolic || !diastolic) return { label: "Unknown", color: "text-muted-foreground bg-muted" };
  if (systolic > 180 || diastolic > 120) {
    return { label: "Hypertensive Crisis", color: "text-destructive bg-destructive-subtle border-destructive dark:text-destructive" };
  }
  if (systolic >= 140 || diastolic >= 90) {
    return { label: "Stage 2 HTN", color: "text-destructive bg-destructive-subtle border-destructive dark:text-destructive" };
  }
  if (systolic >= 130 || diastolic >= 80) {
    return { label: "Stage 1 HTN", color: "text-warning bg-warning-subtle border-warning dark:text-warning" };
  }
  if (systolic >= 120 && diastolic < 80) {
    return { label: "Elevated", color: "text-warning bg-warning-subtle border-yellow-500/20 dark:text-warning" };
  }
  if (systolic < 90 || diastolic < 60) {
    return { label: "Hypotension", color: "text-info bg-info-subtle border-info dark:text-info" };
  }
  return { label: "Normal BP", color: "text-success bg-success-subtle border-success dark:text-success" };
}

// Helper: BMI Category
function getBmiCategory(bmi?: number | null) {
  if (!bmi || !Number.isFinite(bmi)) return { label: "N/A", color: "text-muted-foreground bg-muted" };
  if (bmi < 18.5) return { label: "Underweight", color: "text-info bg-info-subtle dark:text-info" };
  if (bmi < 25) return { label: "Normal weight", color: "text-success bg-success-subtle dark:text-success" };
  if (bmi < 30) return { label: "Overweight", color: "text-warning bg-warning-subtle dark:text-warning" };
  return { label: "Obesity", color: "text-destructive bg-destructive-subtle dark:text-destructive" };
}

// Helper: SpO2 Category
function getSpo2Category(spo2?: number | null) {
  if (!spo2) return null;
  if (spo2 < 90) return { label: "Critical Hypoxia", color: "text-destructive bg-destructive-subtle" };
  if (spo2 < 95) return { label: "Borderline Hypoxia", color: "text-warning bg-warning-subtle" };
  return { label: "Optimal", color: "text-success bg-success-subtle" };
}

// Helper: Fever Category
function getTempCategory(temp?: number | null) {
  if (!temp) return null;
  if (temp >= 39.0) return { label: "High Fever", color: "text-destructive bg-destructive-subtle" };
  if (temp >= 38.0) return { label: "Fever", color: "text-warning bg-warning-subtle" };
  if (temp < 35.5) return { label: "Hypothermia", color: "text-info bg-info-subtle" };
  return { label: "Normal", color: "text-success bg-success-subtle" };
}

// Check if a vital reading is abnormal
function isAbnormalVitals(v?: any) {
  if (!v) return false;
  const sys = v.systolic || v.systolicBp;
  const dia = v.diastolic || v.diastolicBp;
  const temp = v.temperature;
  const spo2 = v.spo2 || v.oxygenSaturation;
  const pulse = v.pulse || v.heartRate;

  if (sys && (sys >= 140 || sys < 90)) return true;
  if (dia && (dia >= 90 || dia < 60)) return true;
  if (temp && (temp >= 38.0 || temp < 35.5)) return true;
  if (spo2 && spo2 < 95) return true;
  if (pulse && (pulse > 100 || pulse < 55)) return true;
  return false;
}

export function TriageVitalsView() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);
  const { data: tenantSettings } = useTenantSettingsQuery();

  // Active view tab: "queue" | "history" | "alerts"
  const [activeTab, setActiveTab] = useState<"queue" | "history" | "alerts">("queue");
  const [queueSearch, setQueueSearch] = useState("");
  const [historySearch, setHistorySearch] = useState("");

  // Queries
  const {
    data: triageQueue = [],
    isLoading: isQueueLoading,
    refetch: refetchQueue,
  } = useNurseTriageQueueQuery(tenant?.id);

  const { data: generalQueue = [] } = useQueueQuery();

  const {
    data: encountersData,
    isLoading: isEncountersLoading,
    refetch: refetchEncounters,
  } = useEncountersQuery({ limit: 50 });

  const { data: tenantVitals = [], refetch: refetchTenantVitals } = useTenantVitalsQuery({ limit: 50 });

  const recordVitalsMutation = useRecordVitalsMutation();

  // Selected patient for taking vitals
  const [intakePatient, setIntakePatient] = useState<{
    patientId?: string;
    encounterId?: string;
    appointmentId?: string;
    name: string;
    mrn: string;
    age: string;
    gender?: string;
    queueNumber?: string | number;
    reason?: string;
  } | null>(null);

  // Form State
  const [vitalsForm, setVitalsForm] = useState({
    systolic: "120",
    diastolic: "80",
    heartRate: "72",
    temperature: "36.8",
    spO2: "98",
    respiratoryRate: "16",
    weightKg: "70",
    heightCm: "175",
    painScore: "0",
    triageCategory: "ROUTINE",
    notes: "",
  });

  // Computed BMI in real-time
  const computedBmi = useMemo(() => {
    const w = parseFloat(vitalsForm.weightKg);
    const h = parseFloat(vitalsForm.heightCm);
    if (w > 0 && h > 0) {
      const hM = h / 100;
      const val = w / (hM * hM);
      return Number.isFinite(val) ? Number(val.toFixed(1)) : null;
    }
    return null;
  }, [vitalsForm.weightKg, vitalsForm.heightCm]);

  // Modal for Walk-in Patient Registry Lookup
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);
  const {
    data: paginatedPatients,
    query: patientQuery,
    updateQuery: updatePatientQuery,
    isLoading: isPatientsLoading,
  } = useGetPaginatedPatients();

  // Modal for Viewing / Printing Vital Signs Slip
  const [viewingSlip, setViewingSlip] = useState<{
    patientName: string;
    mrn: string;
    age?: string;
    gender?: string;
    recordedAt: string;
    vitals: any;
    triageCategory?: string;
    notes?: string;
  } | null>(null);

  // Encounters list
  const encounters: Encounter[] = useMemo(() => {
    if (!encountersData) return [];
    if (Array.isArray(encountersData)) return encountersData;
    if (Array.isArray((encountersData as any).items)) return (encountersData as any).items;
    return [];
  }, [encountersData]);

  // Combined Vitals History (from Encounters + direct vital sign records)
  const vitalsHistory = useMemo(() => {
    const records: Array<{
      id: string;
      encounterId?: string;
      patientId?: string;
      patientName: string;
      mrn: string;
      age: string;
      gender: string;
      recordedAt: string;
      vital: any;
      triageCategory: string;
      status: string;
    }> = [];

    // From encounters with vital signs
    encounters.forEach((enc) => {
      if (Array.isArray(enc.vitalSigns) && enc.vitalSigns.length > 0) {
        enc.vitalSigns.forEach((v: any) => {
          const p = enc.patient;
          const pName = p ? `${p.firstName ?? ""} ${p.lastName ?? ""}`.trim() : "Patient";
          const pAge = p?.dateOfBirth
            ? `${new Date().getFullYear() - new Date(p.dateOfBirth).getFullYear()} yrs`
            : "Adult";

          records.push({
            id: v.id || `${enc.id}-${v.recordedAt}`,
            encounterId: enc.id,
            patientId: enc.patientId,
            patientName: pName,
            mrn: p?.medicalRecordNo || "N/A",
            age: pAge,
            gender: p?.gender || "Unknown",
            recordedAt: v.recordedAt || enc.startedAt || new Date().toISOString(),
            vital: v,
            triageCategory: enc.type === "EMERGENCY" ? "EMERGENCY" : "ROUTINE",
            status: enc.status,
          });
        });
      }
    });

    // From direct tenant vitals
    if (Array.isArray(tenantVitals)) {
      tenantVitals.forEach((tv: any) => {
        if (!records.some((r) => r.id === tv.id)) {
          const p = tv.patient;
          const pName = p ? `${p.firstName ?? ""} ${p.lastName ?? ""}`.trim() : "Patient";
          const pAge = p?.dateOfBirth
            ? `${new Date().getFullYear() - new Date(p.dateOfBirth).getFullYear()} yrs`
            : "Adult";

          records.push({
            id: tv.id,
            encounterId: tv.encounterId,
            patientId: tv.patientId,
            patientName: pName,
            mrn: p?.medicalRecordNo || "N/A",
            age: pAge,
            gender: p?.gender || "Unknown",
            recordedAt: tv.recordedAt || tv.createdAt || new Date().toISOString(),
            vital: tv,
            triageCategory: "ROUTINE",
            status: tv.encounter?.status || "OPEN",
          });
        }
      });
    }

    // Sort by recordedAt desc
    return records.sort(
      (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
    );
  }, [encounters, tenantVitals]);

  // High-Risk / Abnormal Vitals Feed
  const abnormalAlerts = useMemo(() => {
    return vitalsHistory.filter((r) => isAbnormalVitals(r.vital));
  }, [vitalsHistory]);

  // Combined Active Triage Queue
  const activeQueue = useMemo(() => {
    const list: TriageQueueItem[] = [...triageQueue];

    // Also include checked-in general queue appointments not yet in list
    generalQueue.forEach((item: any) => {
      const isCheckedIn = item.status === "CHECKED_IN" || item.status === "CONFIRMED";
      if (isCheckedIn && !list.some((q) => q.appointmentId === item.id || q.mrn === item.patient?.medicalRecordNo)) {
        list.push({
          id: item.id,
          appointmentId: item.id,
          patientId: item.patientId || item.patient?.id,
          name: `${item.patient?.firstName ?? ""} ${item.patient?.lastName ?? ""}`.trim() || "Patient",
          mrn: item.patient?.medicalRecordNo || "N/A",
          age: item.patient?.dateOfBirth
            ? `${new Date().getFullYear() - new Date(item.patient.dateOfBirth).getFullYear()} yrs`
            : "Adult",
          gender: item.patient?.gender || "Unknown",
          queueNumber: item.queueNumber || undefined,
          arrival: item.checkInAt
            ? new Date(item.checkInAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "Today",
          reason: item.reason || "General Consultation",
          locationId: item.locationId,
          departmentId: item.departmentId,
        });
      }
    });

    if (!queueSearch.trim()) return list;
    const q = queueSearch.toLowerCase();
    return list.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.mrn.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q)
    );
  }, [triageQueue, generalQueue, queueSearch]);

  // Real KPI Metrics
  const metrics = useMemo(() => {
    const awaitingCount = activeQueue.length;

    // Vitals recorded today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const recordedTodayCount = vitalsHistory.filter(
      (r) => new Date(r.recordedAt).getTime() >= startOfToday.getTime()
    ).length;

    // Abnormal / critical alerts count
    const alertsCount = abnormalAlerts.length;

    // Active consultations
    const activeConsultsCount = encounters.filter((e) => e.status === "OPEN").length;

    return {
      awaitingCount,
      recordedTodayCount,
      alertsCount,
      activeConsultsCount,
    };
  }, [activeQueue, vitalsHistory, abnormalAlerts, encounters]);

  // Open intake form for a selected queue item
  function handleStartTriage(patient: TriageQueueItem) {
    setIntakePatient({
      patientId: patient.patientId,
      encounterId: patient.encounterId,
      appointmentId: patient.appointmentId,
      name: patient.name,
      mrn: patient.mrn,
      age: patient.age,
      gender: patient.gender,
      queueNumber: patient.queueNumber,
      reason: patient.reason,
    });
    setVitalsForm({
      systolic: "120",
      diastolic: "80",
      heartRate: "72",
      temperature: "36.8",
      spO2: "98",
      respiratoryRate: "16",
      weightKg: "70",
      heightCm: "175",
      painScore: "0",
      triageCategory: "ROUTINE",
      notes: patient.reason ? `Intake complaint: ${patient.reason}` : "",
    });
  }

  // Handle Save Vitals
  function handleSaveVitals() {
    if (!intakePatient) return;

    recordVitalsMutation.mutate(
      {
        patientId: intakePatient.patientId,
        encounterId: intakePatient.encounterId,
        appointmentId: intakePatient.appointmentId,
        mrn: intakePatient.mrn,
        systolic: vitalsForm.systolic,
        diastolic: vitalsForm.diastolic,
        heartRate: vitalsForm.heartRate,
        temperature: vitalsForm.temperature,
        spO2: vitalsForm.spO2,
        respiratoryRate: vitalsForm.respiratoryRate,
        weightKg: vitalsForm.weightKg,
        heightCm: vitalsForm.heightCm,
        painScore: vitalsForm.painScore,
        triageCategory: vitalsForm.triageCategory,
        notes: vitalsForm.notes,
      },
      {
        onSuccess: () => {
          setIntakePatient(null);
          refetchQueue();
          refetchEncounters();
          refetchTenantVitals();
        },
      }
    );
  }

  // Refresh all clinical triage data
  function handleRefreshAll() {
    refetchQueue();
    refetchEncounters();
    refetchTenantVitals();
    queryClient.invalidateQueries({ queryKey: clinicalQueryKeys.nurseTriageQueue(tenant?.id) });
    queryClient.invalidateQueries({ queryKey: appointmentQueryKeys.queue() });
    queryClient.invalidateQueries({ queryKey: encounterQueryKeys.all });
    toast.info("Refreshed triage queue and clinical vitals");
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-primary bg-accent text-primary dark:text-primary font-medium"
            >
              <Activity className="size-3.5 mr-1 text-primary dark:text-primary" />
              Clinical Triage Station • Vital Signs Intake
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Live Clinical Queue
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl text-foreground">
            Triage & Vital Signs Intake
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Assess incoming patients, record vital signs with automated BMI & ESI triage scoring, and route directly to doctor consultations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefreshAll}
            className="rounded-lg border-border text-xs"
          >
            <RefreshCw className="size-3.5 mr-1.5" />
            <span>Refresh</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsWalkInModalOpen(true)}
            className="rounded-lg border-primary text-primary dark:text-primary bg-accent hover:bg-accent text-xs font-semibold"
          >
            <User className="size-3.5 mr-1.5 text-primary" />
            <span>Walk-In / Select Patient</span>
          </Button>

          <Button
            size="sm"
            disabled={activeQueue.length === 0}
            onClick={() => {
              if (activeQueue.length > 0) handleStartTriage(activeQueue[0]);
            }}
            className="rounded-lg bg-primary text-primary-foreground font-semibold text-xs"
          >
            <Plus className="size-3.5 mr-1.5" />
            <span>Triage Next Patient</span>
          </Button>
        </div>
      </div>

      {/* 4 Real Metric KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Awaiting Triage Intake",
            value: `${metrics.awaitingCount} Patients`,
            sub: metrics.awaitingCount > 0 ? "Checked in awaiting vitals" : "Queue currently clear",
            icon: Users,
            color: "from-teal-500/20 to-emerald-500/10 text-primary dark:text-primary",
            border: "border-primary",
          },
          {
            title: "Vitals Recorded Today",
            value: `${metrics.recordedTodayCount} Recorded`,
            sub: "Clinical assessments completed",
            icon: HeartPulse,
            color: "from-sky-500/20 to-blue-500/10 text-info dark:text-info",
            border: "border-info",
          },
          {
            title: "High-Risk / Abnormal Flags",
            value: `${metrics.alertsCount} Alert${metrics.alertsCount === 1 ? "" : "s"}`,
            sub: "BP, Temp, or SpO2 out of range",
            icon: ShieldAlert,
            color: "from-amber-500/20 to-rose-500/10 text-warning dark:text-warning",
            border: "border-warning",
          },
          {
            title: "Active Consultations",
            value: `${metrics.activeConsultsCount} In Progress`,
            sub: "Routed to doctor care",
            icon: Stethoscope,
            color: "from-violet-500/20 to-purple-500/10 text-info dark:text-info",
            border: "border-violet-500/30",
          },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card
              key={m.title}
              className={`border bg-card transition-all ${m.border}`}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">
                  {m.title}
                </CardTitle>
                <div
                  className="flex size-8 items-center justify-center rounded-md bg-muted"
                >
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-foreground">{m.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tabs Bar */}
      <div className="flex border-b border-border gap-2">
        <button
          onClick={() => setActiveTab("queue")}
          className={`flex items-center gap-2 pb-3 px-3 text-sm font-semibold transition-colors border-b-2 ${
            activeTab === "queue"
              ? "border-primary text-primary dark:text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Users className="size-4" />
          <span>Live Intake Queue</span>
          <Badge variant="secondary" className="text-xs px-1.5 py-0 h-4 rounded-full">
            {activeQueue.length}
          </Badge>
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-2 pb-3 px-3 text-sm font-semibold transition-colors border-b-2 ${
            activeTab === "history"
              ? "border-primary text-primary dark:text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Clock className="size-4" />
          <span>Vitals Audit History</span>
          <Badge variant="secondary" className="text-xs px-1.5 py-0 h-4 rounded-full">
            {vitalsHistory.length}
          </Badge>
        </button>

        <button
          onClick={() => setActiveTab("alerts")}
          className={`flex items-center gap-2 pb-3 px-3 text-sm font-semibold transition-colors border-b-2 ${
            activeTab === "alerts"
              ? "border-warning text-warning dark:text-warning"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <AlertTriangle className="size-4" />
          <span>Abnormal & Critical Alerts</span>
          {abnormalAlerts.length > 0 && (
            <Badge
              variant="destructive"
              className="text-xs px-1.5 py-0 h-4 rounded-full animate-pulse"
            >
              {abnormalAlerts.length}
            </Badge>
          )}
        </button>
      </div>

      {/* TAB 1: Live Intake Queue */}
      {activeTab === "queue" && (
        <Card className="border-border bg-card">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold">Arriving Patients Queue</CardTitle>
                <CardDescription className="text-xs">
                  Patients checked in by reception or triage desk waiting for vital signs intake
                </CardDescription>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search name, MRN, reason..."
                    value={queueSearch}
                    onChange={(e) => setQueueSearch(e.target.value)}
                    className="h-8 pl-8 text-xs rounded-lg"
                  />
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {isQueueLoading ? (
              <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
                <Loader2 className="size-5 animate-spin text-primary" />
                <span className="text-xs">Loading triage queue...</span>
              </div>
            ) : activeQueue.length === 0 ? (
              <div className="text-center py-12 border rounded-lg border-dashed border-border space-y-3">
                <div className="flex size-12 items-center justify-center rounded-full bg-accent text-primary mx-auto">
                  <CheckCircle2 className="size-6" />
                </div>
                <h3 className="font-bold text-sm text-foreground">Triage Queue is Empty</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  All checked-in patients have had their vitals recorded. You can select any registered patient to perform a walk-in triage intake.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsWalkInModalOpen(true)}
                  className="rounded-lg text-xs font-semibold"
                >
                  <Plus className="size-3.5 mr-1.5" />
                  Select Patient for Walk-In Intake
                </Button>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {activeQueue.map((p, idx) => (
                  <div
                    key={p.appointmentId || p.patientId || p.mrn || idx}
                    className="flex flex-col justify-between rounded-lg border border-border bg-background p-4 hover:border-primary hover:bg-background transition-all shadow-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge
                          variant="secondary"
                          className="bg-accent text-primary dark:text-primary font-mono text-xs"
                        >
                          {p.queueNumber ? `Queue #${p.queueNumber}` : `#Q-${String(idx + 1).padStart(2, "0")}`}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-mono font-medium">
                          {p.mrn}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-sm text-foreground">{p.name}</h4>
                        <p className="text-xs text-muted-foreground">
                          {p.age} • {p.gender}
                        </p>
                      </div>

                      <div className="rounded-lg bg-muted p-2.5 text-xs space-y-1">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Complaint / Reason:</span>
                          <span className="text-primary dark:text-primary font-medium">
                            {p.arrival}
                          </span>
                        </div>
                        <p className="font-medium text-foreground line-clamp-2">
                          {p.reason}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-border">
                      <Button
                        size="sm"
                        onClick={() => handleStartTriage(p)}
                        className="w-full rounded-lg bg-primary text-primary-foreground font-semibold text-xs shadow-xs"
                      >
                        <Activity className="size-3.5 mr-1.5" />
                        Take Vitals & Triage
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* TAB 2: Vitals Audit History */}
      {activeTab === "history" && (
        <Card className="border-border bg-card">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold">Vitals Audit History</CardTitle>
                <CardDescription className="text-xs">
                  Full historical log of vital signs recorded across hospital encounters
                </CardDescription>
              </div>

              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                <Input
                  placeholder="Filter by name or MRN..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="h-8 pl-8 text-xs rounded-lg"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {isEncountersLoading ? (
              <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
                <Loader2 className="size-5 animate-spin text-primary" />
                <span className="text-xs">Loading vitals history...</span>
              </div>
            ) : vitalsHistory.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground space-y-2">
                <Activity className="size-8 mx-auto text-muted-foreground/50" />
                <p className="text-xs font-semibold">No vitals recorded yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted text-muted-foreground font-semibold border-b border-border">
                    <tr>
                      <th className="py-2.5 px-3">Patient</th>
                      <th className="py-2.5 px-3">Time Recorded</th>
                      <th className="py-2.5 px-3">Blood Pressure</th>
                      <th className="py-2.5 px-3">Pulse</th>
                      <th className="py-2.5 px-3">Temp</th>
                      <th className="py-2.5 px-3">SpO2</th>
                      <th className="py-2.5 px-3">Resp</th>
                      <th className="py-2.5 px-3">BMI</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {vitalsHistory
                      .filter((r) => {
                        if (!historySearch.trim()) return true;
                        const s = historySearch.toLowerCase();
                        return (
                          r.patientName.toLowerCase().includes(s) ||
                          r.mrn.toLowerCase().includes(s)
                        );
                      })
                      .map((rec) => {
                        const v = rec.vital;
                        const sys = v.systolic || v.systolicBp;
                        const dia = v.diastolic || v.diastolicBp;
                        const bpCat = getBpCategory(sys, dia);
                        const bmiCat = getBmiCategory(v.bmi);
                        const isAbnormal = isAbnormalVitals(v);

                        return (
                          <tr
                            key={rec.id}
                            className={`hover:bg-muted transition-colors ${
                              isAbnormal ? "bg-warning-subtle dark:bg-warning-subtle" : ""
                            }`}
                          >
                            <td className="py-2.5 px-3 font-semibold text-foreground">
                              <div>{rec.patientName}</div>
                              <span className="text-xs text-muted-foreground font-mono">
                                {rec.mrn} • {rec.gender}
                              </span>
                            </td>

                            <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                              {new Date(rec.recordedAt).toLocaleString([], {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>

                            <td className="py-2.5 px-3">
                              {sys && dia ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold">{sys}/{dia}</span>
                                  <span
                                    className={`text-xs px-1.5 py-0.5 rounded-sm font-semibold border ${bpCat.color}`}
                                  >
                                    {bpCat.label}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </td>

                            <td className="py-2.5 px-3 font-medium">
                              {v.pulse || v.heartRate ? `${v.pulse || v.heartRate} bpm` : "—"}
                            </td>

                            <td className="py-2.5 px-3 font-medium">
                              {v.temperature ? `${v.temperature}°C` : "—"}
                            </td>

                            <td className="py-2.5 px-3 font-medium">
                              {v.spo2 || v.oxygenSaturation ? (
                                <span
                                  className={
                                    (v.spo2 || v.oxygenSaturation) < 95
                                      ? "text-destructive font-bold"
                                      : ""
                                  }
                                >
                                  {v.spo2 || v.oxygenSaturation}%
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>

                            <td className="py-2.5 px-3 font-medium">
                              {v.respiration || v.respiratoryRate
                                ? `${v.respiration || v.respiratoryRate}/min`
                                : "—"}
                            </td>

                            <td className="py-2.5 px-3">
                              {v.bmi ? (
                                <span
                                  className={`text-xs px-1.5 py-0.5 rounded-sm font-semibold ${bmiCat.color}`}
                                >
                                  {v.bmi} ({bmiCat.label})
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>

                            <td className="py-2.5 px-3 text-right">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  setViewingSlip({
                                    patientName: rec.patientName,
                                    mrn: rec.mrn,
                                    age: rec.age,
                                    gender: rec.gender,
                                    recordedAt: rec.recordedAt,
                                    vitals: rec.vital,
                                    triageCategory: rec.triageCategory,
                                  })
                                }
                                className="h-7 px-2 rounded-lg text-xs"
                              >
                                <Eye className="size-3.5 mr-1" />
                                Slip
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* TAB 3: Abnormal & Critical Alerts */}
      {activeTab === "alerts" && (
        <Card className="border-warning bg-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-warning-subtle text-warning">
                <AlertTriangle className="size-4" />
              </div>
              <div>
                <CardTitle className="text-base font-bold">
                  Abnormal & Emergency Vitals Queue
                </CardTitle>
                <CardDescription className="text-xs">
                  Patients flagged with out-of-range physiological readings requiring priority doctor attention
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {abnormalAlerts.length === 0 ? (
              <div className="text-center py-12 border rounded-lg border-dashed border-border space-y-2">
                <CheckCircle2 className="size-8 mx-auto text-success" />
                <h4 className="font-bold text-sm text-foreground">No Critical Alerts</h4>
                <p className="text-xs text-muted-foreground">
                  All recently assessed patients have vital signs within safe physiological ranges.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {abnormalAlerts.map((rec) => {
                  const v = rec.vital;
                  const sys = v.systolic || v.systolicBp;
                  const dia = v.diastolic || v.diastolicBp;
                  const temp = v.temperature;
                  const spo2 = v.spo2 || v.oxygenSaturation;
                  const pulse = v.pulse || v.heartRate;

                  return (
                    <div
                      key={rec.id}
                      className="rounded-lg border border-warning bg-warning-subtle p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold text-sm text-foreground">
                            {rec.patientName}
                          </h4>
                          <span className="text-xs text-muted-foreground font-mono">
                            {rec.mrn} • {rec.age}
                          </span>
                        </div>
                        <Badge variant="destructive" className="text-xs">
                          Abnormal Vitals
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {sys && dia && (sys >= 140 || sys < 90 || dia >= 90 || dia < 60) && (
                          <div className="rounded-lg bg-background p-2 border border-destructive">
                            <span className="text-xs text-muted-foreground block">
                              Blood Pressure
                            </span>
                            <span className="font-bold text-destructive">
                              {sys}/{dia} mmHg
                            </span>
                          </div>
                        )}

                        {spo2 && spo2 < 95 && (
                          <div className="rounded-lg bg-background p-2 border border-destructive">
                            <span className="text-xs text-muted-foreground block">
                              Oxygen Saturation
                            </span>
                            <span className="font-bold text-destructive">{spo2}% (Hypoxic)</span>
                          </div>
                        )}

                        {temp && (temp >= 38.0 || temp < 35.5) && (
                          <div className="rounded-lg bg-background p-2 border border-destructive">
                            <span className="text-xs text-muted-foreground block">
                              Body Temp
                            </span>
                            <span className="font-bold text-destructive">{temp}°C</span>
                          </div>
                        )}

                        {pulse && (pulse > 100 || pulse < 55) && (
                          <div className="rounded-lg bg-background p-2 border border-destructive">
                            <span className="text-xs text-muted-foreground block">
                              Heart Rate
                            </span>
                            <span className="font-bold text-destructive">{pulse} bpm</span>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end pt-2 border-t border-warning">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setViewingSlip({
                              patientName: rec.patientName,
                              mrn: rec.mrn,
                              age: rec.age,
                              gender: rec.gender,
                              recordedAt: rec.recordedAt,
                              vitals: rec.vital,
                              triageCategory: "EMERGENCY",
                            })
                          }
                          className="rounded-lg text-xs h-8 border-warning"
                        >
                          <Eye className="size-3.5 mr-1" />
                          View Complete Slip
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Vitals Intake Form Modal */}
      {intakePatient && (
        <Dialog open={Boolean(intakePatient)} onOpenChange={(open) => !open && setIntakePatient(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg p-6">
            <DialogHeader className="border-b border-border pb-3">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                  <Activity className="size-5" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-bold">
                    Triage & Vital Signs Intake: {intakePatient.name}
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    MRN: {intakePatient.mrn} • {intakePatient.age} • {intakePatient.gender}
                    {intakePatient.queueNumber ? ` • Queue #${intakePatient.queueNumber}` : ""}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-5 pt-3">
              {/* Section 1: Hemodynamics */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Heart className="size-3.5 text-destructive" />
                    Cardiovascular & Hemodynamics
                  </h4>
                  {vitalsForm.systolic && vitalsForm.diastolic && (
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        getBpCategory(
                          parseInt(vitalsForm.systolic),
                          parseInt(vitalsForm.diastolic)
                        ).color
                      }`}
                    >
                      {
                        getBpCategory(
                          parseInt(vitalsForm.systolic),
                          parseInt(vitalsForm.diastolic)
                        ).label
                      }
                    </Badge>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Systolic BP (mmHg)</Label>
                    <Input
                      type="number"
                      value={vitalsForm.systolic}
                      onChange={(e) => setVitalsForm({ ...vitalsForm, systolic: e.target.value })}
                      className="rounded-lg text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Diastolic BP (mmHg)</Label>
                    <Input
                      type="number"
                      value={vitalsForm.diastolic}
                      onChange={(e) => setVitalsForm({ ...vitalsForm, diastolic: e.target.value })}
                      className="rounded-lg text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Pulse / Heart Rate (bpm)</Label>
                    <Input
                      type="number"
                      value={vitalsForm.heartRate}
                      onChange={(e) => setVitalsForm({ ...vitalsForm, heartRate: e.target.value })}
                      className="rounded-lg text-xs h-9"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Respiratory & Temperature */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Thermometer className="size-3.5 text-warning" />
                  Respiratory & Body Temperature
                </h4>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Temperature (°C)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={vitalsForm.temperature}
                      onChange={(e) => setVitalsForm({ ...vitalsForm, temperature: e.target.value })}
                      className="rounded-lg text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-medium">SpO2 Oxygen Sat (%)</Label>
                    <Input
                      type="number"
                      value={vitalsForm.spO2}
                      onChange={(e) => setVitalsForm({ ...vitalsForm, spO2: e.target.value })}
                      className="rounded-lg text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Resp Rate (/min)</Label>
                    <Input
                      type="number"
                      value={vitalsForm.respiratoryRate}
                      onChange={(e) =>
                        setVitalsForm({ ...vitalsForm, respiratoryRate: e.target.value })
                      }
                      className="rounded-lg text-xs h-9"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Anthropometrics & BMI */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <TrendingUp className="size-3.5 text-info" />
                    Anthropometrics & Automatic BMI
                  </h4>
                  {computedBmi && (
                    <Badge variant="outline" className={`text-xs ${getBmiCategory(computedBmi).color}`}>
                      BMI: {computedBmi} kg/m² • {getBmiCategory(computedBmi).label}
                    </Badge>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Weight (kg)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={vitalsForm.weightKg}
                      onChange={(e) => setVitalsForm({ ...vitalsForm, weightKg: e.target.value })}
                      className="rounded-lg text-xs h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Height (cm)</Label>
                    <Input
                      type="number"
                      value={vitalsForm.heightCm}
                      onChange={(e) => setVitalsForm({ ...vitalsForm, heightCm: e.target.value })}
                      className="rounded-lg text-xs h-9"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Pain Scale & Triage Acuity */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <AlertCircle className="size-3.5 text-info" />
                  Pain Score & Triage Acuity (Manchester/ESI)
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">
                      Pain Score (0–10 Numeric Rating)
                    </Label>
                    <div className="flex items-center gap-1.5 pt-1">
                      {["0", "2", "4", "6", "8", "10"].map((score) => (
                        <button
                          key={score}
                          type="button"
                          onClick={() => setVitalsForm({ ...vitalsForm, painScore: score })}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            vitalsForm.painScore === score
                              ? parseInt(score) >= 7
                                ? "bg-destructive-subtle text-destructive border-destructive shadow-xs"
                                : parseInt(score) >= 4
                                ? "bg-warning-subtle text-warning border-warning shadow-xs"
                                : "bg-accent text-accent-foreground border-primary shadow-xs"
                              : "bg-muted border-border hover:bg-muted"
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Triage Acuity Category</Label>
                    <Select
                      value={vitalsForm.triageCategory}
                      onValueChange={(val) =>
                        setVitalsForm({ ...vitalsForm, triageCategory: val })
                      }
                    >
                      <SelectTrigger className="rounded-lg text-xs h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg text-xs">
                        <SelectItem value="ROUTINE">
                          🟢 Level 3: ROUTINE (Standard outpatient consult)
                        </SelectItem>
                        <SelectItem value="URGENT">
                          🟡 Level 2: URGENT (Prompt evaluation &lt; 30 mins)
                        </SelectItem>
                        <SelectItem value="EMERGENCY">
                          🔴 Level 1: EMERGENCY (Immediate doctor intervention)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Section 5: Nurse Notes */}
              <div className="space-y-1">
                <Label className="text-xs font-medium">
                  Nurse Clinical Observation / Chief Complaint
                </Label>
                <Textarea
                  placeholder="Record presenting symptoms, observation notes, or triage remarks..."
                  rows={2}
                  value={vitalsForm.notes}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, notes: e.target.value })}
                  className="rounded-lg text-xs resize-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIntakePatient(null)}
                  className="rounded-lg text-xs"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  disabled={recordVitalsMutation.isPending}
                  onClick={handleSaveVitals}
                  className="rounded-lg bg-primary text-primary-foreground font-semibold text-xs"
                >
                  {recordVitalsMutation.isPending ? (
                    <>
                      <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                      Saving Vitals...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-3.5 mr-1.5" />
                      Save Vitals & Route to Doctor Queue
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Walk-In / Patient Registry Modal */}
      <Dialog open={isWalkInModalOpen} onOpenChange={setIsWalkInModalOpen}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto rounded-lg p-6">
          <DialogHeader className="border-b border-border pb-3">
            <DialogTitle className="text-base font-bold">
              Select Patient for Walk-In Triage
            </DialogTitle>
            <DialogDescription className="text-xs">
              Search by patient name, MRN, or phone to initiate immediate triage intake
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                placeholder="Search patient registry..."
                value={patientQuery.search || ""}
                onChange={(e) => updatePatientQuery({ search: e.target.value, page: 1 })}
                className="pl-9 text-xs rounded-lg h-10"
              />
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto">
              {isPatientsLoading ? (
                <div className="text-center py-8 text-xs text-muted-foreground flex items-center justify-center gap-2">
                  <Loader2 className="size-4 animate-spin text-primary" />
                  Loading patients...
                </div>
              ) : !paginatedPatients?.data?.result || paginatedPatients.data.result.length === 0 ? (
                <div className="text-center py-8 text-xs text-muted-foreground">
                  No registered patients found matching &quot;{patientQuery.search}&quot;
                </div>
              ) : (
                paginatedPatients.data.result.map((pt) => (
                  <div
                    key={pt.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted transition-colors"
                  >
                    <div>
                      <h5 className="font-bold text-xs text-foreground">
                        {pt.firstName} {pt.lastName}
                      </h5>
                      <span className="text-xs text-muted-foreground font-mono">
                        {pt.medicalRecordNo} • {pt.gender} • {pt.phone || "No phone"}
                      </span>
                    </div>

                    <Button
                      size="sm"
                      onClick={() => {
                        setIsWalkInModalOpen(false);
                        handleStartTriage({
                          patientId: pt.id,
                          name: `${pt.firstName} ${pt.lastName}`.trim(),
                          mrn: pt.medicalRecordNo,
                          age: pt.dateOfBirth
                            ? `${new Date().getFullYear() - new Date(pt.dateOfBirth).getFullYear()} yrs`
                            : "Adult",
                          gender: pt.gender,
                          arrival: "Walk-In",
                          reason: "Walk-In Triage Intake",
                        });
                      }}
                      className="rounded-lg text-xs bg-accent hover:bg-accent text-accent-foreground font-semibold h-8"
                    >
                      <Plus className="size-3.5 mr-1" />
                      Take Vitals
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Printable Vital Signs Slip Modal */}
      {viewingSlip && (
        <Dialog open={Boolean(viewingSlip)} onOpenChange={(open) => !open && setViewingSlip(null)}>
          <DialogContent className="max-w-md rounded-lg p-6">
            <div id="vital-signs-slip" className="space-y-4">
              <div className="text-center border-b border-border pb-3 space-y-1">
                <div className="flex flex-col items-center justify-center gap-1.5 text-primary font-semibold text-sm uppercase tracking-wider">
                  <TenantLogo src={tenantSettings?.logoUrl ?? tenant?.logoUrl} alt={tenantSettings?.facilityName ?? tenant?.name ?? "Facility logo"} width={160} height={48} className="h-12 w-auto max-w-40" />
                  {tenantSettings?.facilityName || tenant?.name || "VitalCore Hospital System"}
                </div>
                <h3 className="font-black text-base text-foreground">
                  Clinical Vital Signs Intake Slip
                </h3>
                <p className="text-xs text-muted-foreground">
                  Station: Nursing Triage 01 • Recorded:{" "}
                  {new Date(viewingSlip.recordedAt).toLocaleString()}
                </p>
              </div>

              {/* Patient Info */}
              <div className="rounded-lg bg-muted p-3 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Patient:</span>
                  <span className="font-bold text-foreground">{viewingSlip.patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">MRN:</span>
                  <span className="font-mono font-bold">{viewingSlip.mrn}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Demographics:</span>
                  <span>{viewingSlip.age} • {viewingSlip.gender}</span>
                </div>
              </div>

              {/* Vitals Summary Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg border border-border bg-background">
                  <span className="text-xs text-muted-foreground block">Blood Pressure</span>
                  <span className="font-bold text-foreground">
                    {viewingSlip.vitals.systolic || viewingSlip.vitals.systolicBp || "—"} /{" "}
                    {viewingSlip.vitals.diastolic || viewingSlip.vitals.diastolicBp || "—"} mmHg
                  </span>
                </div>

                <div className="p-2.5 rounded-lg border border-border bg-background">
                  <span className="text-xs text-muted-foreground block">Pulse Rate</span>
                  <span className="font-bold text-foreground">
                    {viewingSlip.vitals.pulse || viewingSlip.vitals.heartRate || "—"} bpm
                  </span>
                </div>

                <div className="p-2.5 rounded-lg border border-border bg-background">
                  <span className="text-xs text-muted-foreground block">Body Temp</span>
                  <span className="font-bold text-foreground">
                    {viewingSlip.vitals.temperature || "—"} °C
                  </span>
                </div>

                <div className="p-2.5 rounded-lg border border-border bg-background">
                  <span className="text-xs text-muted-foreground block">SpO2 Oxygen</span>
                  <span className="font-bold text-foreground">
                    {viewingSlip.vitals.spo2 || viewingSlip.vitals.oxygenSaturation || "—"}%
                  </span>
                </div>

                <div className="p-2.5 rounded-lg border border-border bg-background">
                  <span className="text-xs text-muted-foreground block">Respiration</span>
                  <span className="font-bold text-foreground">
                    {viewingSlip.vitals.respiration || viewingSlip.vitals.respiratoryRate || "—"} /min
                  </span>
                </div>

                <div className="p-2.5 rounded-lg border border-border bg-background">
                  <span className="text-xs text-muted-foreground block">Body Mass Index</span>
                  <span className="font-bold text-foreground">
                    {viewingSlip.vitals.bmi ? `${viewingSlip.vitals.bmi} kg/m²` : "—"}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>Triage: {viewingSlip.triageCategory || "ROUTINE"}</span>
                <span>Verified by Nurse Officer</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewingSlip(null)}
                className="rounded-lg text-xs"
              >
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => window.print()}
                className="rounded-lg text-xs bg-accent hover:bg-accent text-accent-foreground font-semibold"
              >
                <Printer className="size-3.5 mr-1.5" />
                Print Slip
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
