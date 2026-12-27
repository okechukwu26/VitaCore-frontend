"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Activity,
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Heart,
  Microscope,
  Pill,
  Plus,
  Search,
  Send,
  Sparkles,
  Stethoscope,
  Thermometer,
  User,
  Users,
  X,
  RefreshCw,
  Eye,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/stores/auth-store";
import { ListSkeleton } from "@/components/ui/loading-skeletons";
import { useDoctorQueueQuery } from "@/hooks/query/clinical";
import { useQueueQuery } from "@/hooks/query/appointments";
import { useEncountersQuery } from "@/hooks/query/encounters";
import { usePrescriptionsQuery } from "@/hooks/query/prescription";
import {
  useLabWorklistQuery,
  useRadiologyWorklistQuery,
} from "@/hooks/query/diagnostic";
import { useGetLocations } from "@/hooks/query/location";
import { useStartEncounterMutation } from "@/hooks/mutation/encounters";
import { ConsultationSessionModal } from "@/components/dashboard/_components/appointments/consultation-session-modal";
import { PrescriptionModal } from "@/components/dashboard/_components/doctor/prescription-modal";
import { DiagnosticOrderModal } from "@/components/dashboard/_components/doctor/diagnostic-order-modal";
import { DiagnosticReviewModal } from "@/components/dashboard/_components/doctor/diagnostic-review-modal";
import type { Appointment } from "@/interface/appointment";

const ACTIVE_CONSULTATION_STORAGE_KEY = "vitalcore_active_consultation_session";

interface UnifiedQueuePatient {
  id: string;
  patientId: string;
  appointmentId?: string;
  encounterId?: string;
  name: string;
  mrn: string;
  age: string;
  gender: string;
  triage: "ROUTINE" | "URGENT" | "EMERGENCY";
  vitals: string;
  complaint: string;
  waitingTime: string;
  rawAppointment?: Appointment;
}

export function DoctorDashboardView() {
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);

  // Live queries
  const {
    data: encountersQueue = [],
    isLoading: isLoadingEncQueue,
    refetch: refetchDoctorQueue,
  } = useDoctorQueueQuery(tenant?.id);

  const {
    data: appointmentsQueue = [],
    isLoading: isLoadingAptQueue,
    refetch: refetchAptQueue,
  } = useQueueQuery(undefined, {
    enabled: !!tenant?.id,
  });


  const {
    data: encountersData,
    isLoading: isLoadingEncounters,
    refetch: refetchEncounters,
  } = useEncountersQuery({
    limit: 50,
  });

  const {
    data: prescriptionsData,
    isLoading: isLoadingPrescriptions,
    refetch: refetchPrescriptions,
  } = usePrescriptionsQuery({
    tenantId: tenant?.id,
    limit: 50,
  });

  const {
    data: labWorklist = [],
    isLoading: isLoadingLab,
    refetch: refetchLab,
  } = useLabWorklistQuery(tenant?.id);

  const {
    data: radWorklist = [],
    isLoading: isLoadingRad,
    refetch: refetchRad,
  } = useRadiologyWorklistQuery(tenant?.id);

  const { data: locations = [] } = useGetLocations();
  const defaultLocationId = locations[0]?.id || "default";

  const startEncounterMutation = useStartEncounterMutation();

  // Search & Filter state for queue
  const [searchQuery, setSearchQuery] = useState("");
  const [triageFilter, setTriageFilter] = useState<"ALL" | "EMERGENCY" | "URGENT" | "ROUTINE">("ALL");
  const [activeTab, setActiveTab] = useState<"queue" | "encounters">("queue");

  // Modal States
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedEncounterId, setSelectedEncounterId] = useState<string | null>(null);

  const [isPrescriptionOpen, setIsPrescriptionOpen] = useState(false);
  const [activeModalPatient, setActiveModalPatient] = useState<{
    encounterId?: string;
    patientName?: string;
    patientMrn?: string;
  } | null>(null);

  const [isDiagnosticOrderOpen, setIsDiagnosticOrderOpen] = useState(false);

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState<any | null>(null);

  // Active Consultation Session Tracking (from localStorage)
  const [activeSession, setActiveSession] = useState<{
    appointmentId?: string;
    patientId?: string;
    encounterId?: string;
    patientName?: string;
    mrn?: string;
    complaint?: string;
    startedAt?: number;
    rawAppointment?: Appointment;
  } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(ACTIVE_CONSULTATION_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch { }
    return null;
  });

  // Re-sync active session from localStorage on focus/update
  useEffect(() => {
    function checkActiveSession() {
      try {
        const raw = localStorage.getItem(ACTIVE_CONSULTATION_STORAGE_KEY);
        if (raw) {
          setActiveSession(JSON.parse(raw));
        } else {
          setActiveSession(null);
        }
      } catch { }
    }
    window.addEventListener("storage", checkActiveSession);
    return () => window.removeEventListener("storage", checkActiveSession);
  }, []);

  // Merge and deduplicate waiting queue from encounters and checked-in appointments
  const unifiedQueue: UnifiedQueuePatient[] = useMemo(() => {
    const list: UnifiedQueuePatient[] = [];
    const seenPatientIds = new Set<string>();

    // 1. First add patients from encounters queue (already have active clinical encounters)
    for (const item of encountersQueue) {
      const pId = item.patientId || item.id;
      if (pId) seenPatientIds.add(pId);
      list.push({
        id: item.id,
        patientId: pId,
        appointmentId: item.appointmentId,
        encounterId: item.id,
        name: item.name,
        mrn: item.mrn,
        age: item.age,
        gender: item.gender,
        triage: item.triage || "ROUTINE",
        vitals: item.vitals,
        complaint: item.complaint,
        waitingTime: item.waitingTime,
      });
    }

    // 2. Add checked-in appointments from appointments queue
    for (const apt of appointmentsQueue) {
      if (apt.status !== "CHECKED_IN" && apt.status !== "IN_PROGRESS") continue;
      if (apt.patientId && seenPatientIds.has(apt.patientId)) continue;
      if (apt.patientId) seenPatientIds.add(apt.patientId);

      const p = apt.patient;
      const age = p?.dateOfBirth
        ? `${new Date().getFullYear() - new Date(p.dateOfBirth).getFullYear()} yrs`
        : "Adult";
      const rawPriority = (apt as any).priority;
      const triageVal =
        rawPriority === "EMERGENCY"
          ? "EMERGENCY"
          : rawPriority === "URGENT"
            ? "URGENT"
            : "ROUTINE";

      list.push({
        id: apt.id,
        patientId: apt.patientId,
        appointmentId: apt.id,
        name: `${p?.firstName || ""} ${p?.lastName || ""}`.trim() || "Patient",
        mrn: p?.medicalRecordNo || "N/A",
        age,
        gender: p?.gender || "Unknown",
        triage: triageVal,
        vitals: "Vitals Pending",
        complaint: apt.reason || "General Consultation",
        waitingTime: apt.checkInAt
          ? new Date(apt.checkInAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : "Checked In",
        rawAppointment: apt,
      });
    }

    return list;
  }, [encountersQueue, appointmentsQueue]);

  // Filtered queue based on search & triage filter
  const filteredQueue = useMemo(() => {
    return unifiedQueue.filter((p) => {
      if (triageFilter !== "ALL" && p.triage !== triageFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.mrn.toLowerCase().includes(q) ||
          p.complaint.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [unifiedQueue, triageFilter, searchQuery]);

  // Computed live metrics
  const queueEmergencyCount = unifiedQueue.filter((p) => p.triage === "EMERGENCY").length;
  const queueUrgentCount = unifiedQueue.filter((p) => p.triage === "URGENT").length;

  const encountersList = encountersData?.items || [];
  const closedEncountersCount = encountersList.filter((e) => e.status === "CLOSED").length;
  const openEncountersCount = encountersList.filter((e) => e.status === "OPEN").length;

  const totalPrescriptionsCount = prescriptionsData?.total ?? prescriptionsData?.items?.length ?? 0;

  // Unified Diagnostic Findings list from lab and radiology worklists
  const diagnosticFindings = useMemo(() => {
    const list: any[] = [];

    // Lab worklist items
    for (const item of labWorklist) {
      list.push({
        id: item.id,
        orderId: item.orderId,
        patient: item.patient,
        mrn: item.mrn,
        test: item.test,
        doctor: item.doctor,
        specimen: item.specimen,
        status: item.status,
        ordered: item.ordered,
        result: item.result,
        resultValue: item.resultValue,
        unit: item.unit,
        referenceRange: item.referenceRange,
        reportedAt: item.reportedAt,
        type: "LAB",
      });
    }

    // Radiology worklist items
    for (const item of radWorklist) {
      list.push({
        id: item.id,
        orderId: item.orderId,
        patient: item.patient,
        mrn: item.mrn,
        test: item.modality || "Imaging Study",
        modality: item.modality,
        doctor: item.doctor,
        status: item.status,
        ordered: item.ordered,
        indication: item.indication,
        resultSummary: item.resultSummary,
        reportUrl: item.reportUrl,
        reportedAt: item.reportedAt,
        type: "RADIOLOGY",
      });
    }

    return list;
  }, [labWorklist, radWorklist]);

  const pendingDiagnosticReviewsCount = diagnosticFindings.filter(
    (f) => f.status === "COMPLETED" || f.status === "REPORTED" || f.resultValue || f.resultSummary
  ).length;

  // Actions
  function handleRefreshAll() {
    refetchDoctorQueue();
    refetchAptQueue();
    refetchEncounters();
    refetchPrescriptions();
    refetchLab();
    refetchRad();
    toast.success("Consultation workspace refreshed with live hospital data");
  }

  function handleStartConsultation(patient: UnifiedQueuePatient) {
    if (patient.rawAppointment) {
      setSelectedAppointment(patient.rawAppointment);
      setSelectedEncounterId(patient.encounterId || null);
      setIsConsultationOpen(true);
      return;
    }

    // If already has an encounter ID, open session directly
    if (patient.encounterId) {
      setSelectedEncounterId(patient.encounterId);
      setSelectedAppointment(null);
      setIsConsultationOpen(true);
      return;
    }

    // If an appointment ID exists, start encounter
    if (patient.appointmentId) {
      startEncounterMutation.mutate(
        {
          appointmentId: patient.appointmentId,
          patientId: patient.patientId,
          locationId: defaultLocationId,
          clinicianId: user?.id,
          type: "OUTPATIENT",
          chiefComplaint: patient.complaint,
        },
        {
          onSuccess: (newEnc) => {
            setSelectedEncounterId(newEnc.id);
            setSelectedAppointment(null);
            setIsConsultationOpen(true);
          },
        }
      );
      return;
    }

    // Direct encounter start
    startEncounterMutation.mutate(
      {
        patientId: patient.patientId,
        locationId: defaultLocationId,
        clinicianId: user?.id,
        type: "OUTPATIENT",
        chiefComplaint: patient.complaint,
      },
      {
        onSuccess: (newEnc) => {
          setSelectedEncounterId(newEnc.id);
          setSelectedAppointment(null);
          setIsConsultationOpen(true);
        },
      }
    );
  }

  function handleCallNextPatient() {
    if (unifiedQueue.length === 0) {
      toast.info("Waiting room queue is clear. No patients currently awaiting consultation.");
      return;
    }
    const nextPatient = unifiedQueue[0];
    toast.info(`Calling patient ${nextPatient.name} (MRN: ${nextPatient.mrn}) into consulting room`);
    handleStartConsultation(nextPatient);
  }

  function handleOpenPrescriptionForPatient(patient: UnifiedQueuePatient) {
    setActiveModalPatient({
      encounterId: patient.encounterId,
      patientName: patient.name,
      patientMrn: patient.mrn,
    });
    setIsPrescriptionOpen(true);
  }

  function handleOpenDiagnosticOrderForPatient(patient: UnifiedQueuePatient) {
    setActiveModalPatient({
      encounterId: patient.encounterId,
      patientName: patient.name,
      patientMrn: patient.mrn,
    });
    setIsDiagnosticOrderOpen(true);
  }

  function handleReviewFinding(finding: any) {
    setSelectedFinding(finding);
    setIsReviewModalOpen(true);
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 max-w-7xl mx-auto px-2 sm:px-4 lg:px-6">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-info bg-info-subtle text-info dark:text-info font-semibold"
            >
              <Stethoscope className="size-3.5 mr-1" />
              Clinician Workspace • Consulting Room 04
            </Badge>
            <span className="text-xs text-success dark:text-success font-bold flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-success-subtle animate-pulse" />
              Available for Consultations
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl text-foreground">
            Dr. {user?.lastName || user?.firstName || "Clinician"}&apos;s Medical Desk
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Review waiting room queue, record structured SOAP notes, and issue verified e-prescriptions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleRefreshAll}
            className="rounded-lg text-xs h-9 border-border gap-1.5 hover:bg-muted"
          >
            <RefreshCw className="size-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>

          <Button
            size="sm"
            onClick={handleCallNextPatient}
            className="rounded-lg bg-primary text-primary-foreground font-semibold text-xs h-9 gap-1.5"
          >
            <Plus className="size-3.5" />
            <span>Call Next Patient</span>
          </Button>
        </div>
      </div>

      {/* 4 Doctor Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Waiting Room Queue",
            value: `${unifiedQueue.length} Patients`,
            sub: `${queueEmergencyCount} Emergency • ${queueUrgentCount} Urgent`,
            icon: Users,
            color: "from-sky-500/20 to-blue-500/10 text-info dark:text-info",
          },
          {
            title: "Encounters Today",
            value: `${closedEncountersCount + openEncountersCount} Total`,
            sub: `${closedEncountersCount} Finalized • ${openEncountersCount} In-Progress`,
            icon: FileText,
            color: "from-emerald-500/20 to-teal-500/10 text-success dark:text-success",
          },
          {
            title: "e-Prescriptions Dispatched",
            value: `${totalPrescriptionsCount} Orders`,
            sub: "Routed to Pharmacy dispensary",
            icon: Pill,
            color: "from-violet-500/20 to-purple-500/10 text-info dark:text-info",
          },
          {
            title: "Diagnostic Reviews",
            value: `${diagnosticFindings.length} Orders`,
            sub: `${labWorklist.length} Lab • ${radWorklist.length} Imaging reports`,
            icon: Microscope,
            color: "from-amber-500/20 to-orange-500/10 text-warning dark:text-warning",
          },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="border-border bg-card transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">{m.title}</CardTitle>
                <div className="flex size-8 items-center justify-center rounded-md bg-muted">
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-foreground">{m.value}</div>
                <p className="mt-1 text-xs text-muted-foreground truncate">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Ongoing Active Consultation Banner (if an active session exists in storage) */}
      {activeSession?.appointmentId && (
        <Card className="border-2 border-primary bg-accent rounded-lg shadow-lg p-4 transition-all">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                <Stethoscope className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-primary uppercase tracking-wider">
                    Active Ongoing Consultation
                  </span>
                  <Badge variant="outline" className="text-xs bg-background">
                    In Session
                  </Badge>
                </div>
                <h3 className="text-sm font-bold text-foreground mt-0.5">
                  {activeSession.patientName || "Patient Encounter In Progress"} {activeSession.mrn ? `(${activeSession.mrn})` : ""}
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setActiveModalPatient({
                    encounterId: activeSession.encounterId,
                    patientName: activeSession.patientName,
                    patientMrn: activeSession.mrn,
                  });
                  setIsPrescriptionOpen(true);
                }}
                className="text-xs rounded-lg h-8 gap-1.5 border-violet-500/40 text-info dark:text-info hover:bg-info-subtle"
              >
                <Pill className="size-3.5" />
                Add Medication
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setActiveModalPatient({
                    encounterId: activeSession.encounterId,
                    patientName: activeSession.patientName,
                    patientMrn: activeSession.mrn,
                  });
                  setIsDiagnosticOrderOpen(true);
                }}
                className="text-xs rounded-lg h-8 gap-1.5 border-warning text-warning dark:text-warning hover:bg-warning-subtle"
              >
                <Microscope className="size-3.5" />
                Order Lab/X-Ray
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  if (activeSession.rawAppointment) {
                    setSelectedAppointment(activeSession.rawAppointment);
                  }
                  setSelectedEncounterId(activeSession.encounterId || null);
                  setIsConsultationOpen(true);
                }}
                className="text-xs rounded-lg h-8 font-semibold bg-primary text-primary-foreground gap-1.5 shadow-sm"
              >
                <span>Resume Full Session</span>
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Main Grid: Waiting Room Queue & Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Waiting Room Queue & Consultations */}
        <Card className="border-border bg-card lg:col-span-2 rounded-lg">
          <CardHeader className="p-4 sm:p-5 border-b border-border">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold text-foreground">
                  Consultation & Waiting Room Queue
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground mt-0.5">
                  Triage queue and active patient encounters awaiting medical consultation
                </CardDescription>
              </div>

              <div className="flex items-center gap-2">
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
                  <TabsList className="h-8 bg-muted p-0.5 rounded-lg">
                    <TabsTrigger value="queue" className="text-xs rounded-lg px-2.5">
                      Waiting Queue ({unifiedQueue.length})
                    </TabsTrigger>
                    <TabsTrigger value="encounters" className="text-xs rounded-lg px-2.5">
                      Today&apos;s Encounters ({encountersList.length})
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>

            {/* Queue Search & Triage Filters */}
            {activeTab === "queue" && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 size-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search waiting patients by name, MRN, complaint..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 h-8 text-xs rounded-lg"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {(["ALL", "EMERGENCY", "URGENT", "ROUTINE"] as const).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setTriageFilter(filter)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition-all ${triageFilter === filter
                        ? filter === "EMERGENCY"
                          ? "bg-destructive-subtle text-destructive border-destructive"
                          : filter === "URGENT"
                            ? "bg-warning-subtle text-warning border-warning"
                            : "bg-primary text-primary-foreground border-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent className="p-4 sm:p-5 space-y-3">
            {activeTab === "queue" ? (
              isLoadingEncQueue || isLoadingAptQueue ? (
                <ListSkeleton rows={5} />
              ) : filteredQueue.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center rounded-lg border border-dashed border-border bg-background">
                  <div className="flex size-12 items-center justify-center rounded-lg bg-muted text-muted-foreground mb-3">
                    <Users className="size-6" />
                  </div>
                  <h4 className="text-sm font-bold text-foreground">Waiting Room Queue Clear</h4>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                    There are currently no patients waiting for consultation matching the selected filters.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleRefreshAll}
                    className="mt-4 rounded-lg text-xs h-8 gap-1.5"
                  >
                    <RefreshCw className="size-3.5" />
                    <span>Check for New Patients</span>
                  </Button>
                </div>
              ) : (
                filteredQueue.map((patient) => {
                  const isEmergency = patient.triage === "EMERGENCY";
                  const isUrgent = patient.triage === "URGENT";

                  return (
                    <div
                      key={patient.id}
                      className={`rounded-lg border p-3.5 sm:p-4 transition-all hover:shadow-xs ${isEmergency
                        ? "border-destructive bg-destructive-subtle dark:bg-destructive-subtle"
                        : isUrgent
                          ? "border-warning bg-warning-subtle dark:bg-warning-subtle"
                          : "border-border bg-background hover:border-primary"
                        }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-sm text-foreground">{patient.name}</p>
                            <Badge variant="outline" className="font-mono text-xs bg-background">
                              {patient.mrn}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              • {patient.age}, {patient.gender}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${isEmergency
                                ? "bg-destructive-subtle text-destructive animate-pulse"
                                : isUrgent
                                  ? "bg-warning-subtle text-warning"
                                  : "bg-muted text-muted-foreground"
                                }`}
                            >
                              {patient.triage}
                            </span>
                          </div>

                          <p className="text-xs text-muted-foreground font-medium">
                            Chief Complaint:{" "}
                            <span className="text-muted-foreground">{patient.complaint}</span>
                          </p>
                          <p className="text-xs text-primary font-semibold">
                            {patient.vitals}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <span className="flex items-center text-xs text-muted-foreground mr-1">
                            <Clock className="size-3 mr-1" />
                            {patient.waitingTime}
                          </span>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenPrescriptionForPatient(patient)}
                            className="rounded-lg text-xs h-8 gap-1 text-info dark:text-info border-violet-500/30 hover:bg-info-subtle"
                          >
                            <Pill className="size-3" />
                            <span>Rx</span>
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenDiagnosticOrderForPatient(patient)}
                            className="rounded-lg text-xs h-8 gap-1 text-warning dark:text-warning border-warning hover:bg-warning-subtle"
                          >
                            <Microscope className="size-3" />
                            <span>Order</span>
                          </Button>

                          <Button
                            size="sm"
                            className="rounded-lg text-xs font-semibold bg-primary text-primary-foreground shadow-xs h-8 gap-1"
                            loading={startEncounterMutation.isPending}
                            onClick={() => handleStartConsultation(patient)}
                          >
                            <span>Start SOAP</span>
                            {!startEncounterMutation.isPending && (
                              <ChevronRight className="size-3.5" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              /* Recent Encounters View */
              isLoadingEncounters ? (
                <ListSkeleton rows={4} />
              ) : encountersList.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center rounded-lg border border-dashed border-border bg-background">
                  <FileText className="size-6 text-muted-foreground mb-2" />
                  <p className="text-xs text-muted-foreground">No clinical encounters recorded yet today</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {encountersList.map((enc) => (
                    <div
                      key={enc.id}
                      className="rounded-lg border border-border bg-background p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:border-primary transition-all"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-foreground">
                            {enc.patient?.firstName} {enc.patient?.lastName}
                          </p>
                          <Badge variant="outline" className="font-mono text-xs">
                            {enc.patient?.medicalRecordNo || "N/A"}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={
                              enc.status === "CLOSED"
                                ? "bg-success-subtle text-success dark:text-success border-success text-xs"
                                : "bg-info-subtle text-info dark:text-info border-info text-xs"
                            }
                          >
                            {enc.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-md">
                          {enc.chiefComplaint || enc.history || "Routine OPD Consultation"}
                        </p>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedEncounterId(enc.id);
                          setSelectedAppointment(enc.appointment || null);
                          setIsConsultationOpen(true);
                        }}
                        className="rounded-lg text-xs h-8 gap-1.5 self-start sm:self-auto"
                      >
                        <Eye className="size-3.5" />
                        <span>View Notes</span>
                      </Button>
                    </div>
                  ))}
                </div>
              )
            )}
          </CardContent>
        </Card>

        {/* Right Column: Diagnostic Findings & Worklist */}
        <Card className="border-border bg-card rounded-lg lg:col-span-1">
          <CardHeader className="p-4 sm:p-5 border-b border-border">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-foreground">
                  Diagnostic Findings
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground mt-0.5">
                  Lab & imaging reports ready for clinician review
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-semibold">
                {diagnosticFindings.length} Total
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-5 space-y-3">
            {diagnosticFindings.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-6 text-center rounded-lg border border-dashed border-border bg-background">
                <Microscope className="size-5 text-muted-foreground mb-2" />
                <p className="text-xs font-medium text-foreground">No Pending Reports</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  All laboratory & imaging investigations have been acknowledged.
                </p>
              </div>
            ) : (
              diagnosticFindings.map((finding) => (
                <div
                  key={finding.id}
                  className="rounded-lg border border-border bg-background p-3.5 space-y-2 hover:border-primary transition-all shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-bold text-xs text-foreground truncate">{finding.patient}</p>
                    <span className="rounded-md bg-info-subtle px-1.5 py-0.5 text-xs font-bold text-info dark:text-info shrink-0">
                      {finding.status}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-primary font-semibold">{finding.test}</p>
                    {finding.resultValue ? (
                      <p className="text-xs font-bold text-success dark:text-success mt-0.5">
                        Result: {finding.resultValue} {finding.unit || ""}
                      </p>
                    ) : finding.resultSummary ? (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {finding.resultSummary}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between pt-1.5 text-xs text-muted-foreground border-t border-border">
                    <span>{finding.ordered}</span>
                    <button
                      type="button"
                      onClick={() => handleReviewFinding(finding)}
                      className="font-bold text-primary hover:underline flex items-center gap-1"
                    >
                      <span>View & Sign</span>
                      <ArrowRight className="size-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* MODAL 1: Full Clinical Consultation Session Modal */}
      <ConsultationSessionModal
        isOpen={isConsultationOpen}
        onClose={() => {
          setIsConsultationOpen(false);
          setSelectedAppointment(null);
          setSelectedEncounterId(null);
        }}
        appointment={selectedAppointment}
        encounterId={selectedEncounterId}
        onSessionEnded={() => {
          setIsConsultationOpen(false);
          setSelectedAppointment(null);
          setSelectedEncounterId(null);
          handleRefreshAll();
        }}
      />

      {/* MODAL 2: e-Prescription Modal */}
      <PrescriptionModal
        isOpen={isPrescriptionOpen}
        onClose={() => {
          setIsPrescriptionOpen(false);
          setActiveModalPatient(null);
        }}
        encounterId={activeModalPatient?.encounterId}
        patientName={activeModalPatient?.patientName}
        patientMrn={activeModalPatient?.patientMrn}
        onPrescriptionCreated={() => {
          refetchPrescriptions();
        }}
      />

      {/* MODAL 3: Diagnostic Order Requisition Modal */}
      <DiagnosticOrderModal
        isOpen={isDiagnosticOrderOpen}
        onClose={() => {
          setIsDiagnosticOrderOpen(false);
          setActiveModalPatient(null);
        }}
        encounterId={activeModalPatient?.encounterId}
        patientName={activeModalPatient?.patientName}
        patientMrn={activeModalPatient?.patientMrn}
        onOrderCreated={() => {
          refetchLab();
          refetchRad();
        }}
      />

      {/* MODAL 4: Diagnostic Findings Review & Sign Modal */}
      <DiagnosticReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => {
          setIsReviewModalOpen(false);
          setSelectedFinding(null);
        }}
        finding={selectedFinding}
        onReviewComplete={() => {
          refetchLab();
          refetchRad();
        }}
      />
    </div>
  );
}
