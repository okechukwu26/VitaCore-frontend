"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import {
  Activity,
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Heart,
  HelpCircle,
  Layers,
  MapPin,
  Pill,
  Plus,
  Save,
  Send,
  Sparkles,
  Stethoscope,
  Tag,
  Thermometer,
  User,
  X,
  Check,
  ChevronRight,
  ClipboardList,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

import type { Appointment } from "@/interface/appointment";
import type { Encounter, VitalSignRecord, DiagnosisRecord } from "@/interface/encounter";
import {
  useEncounterByAppointmentQuery,
  useEncounterQuery,
} from "@/hooks/query/encounters";
import {
  useUpdateEncounterNotesMutation,
  useCloseEncounterMutation,
  useRecordEncounterVitalsMutation,
  useRecordEncounterDiagnosisMutation,
} from "@/hooks/mutation/encounters";
import { getApiErrorMessage } from "@/lib/api/client";

interface ConsultationSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  encounterId?: string | null;
  onSessionEnded?: () => void;
}

export function ConsultationSessionModal({
  isOpen,
  onClose,
  appointment,
  encounterId: initialEncounterId,
  onSessionEnded,
}: ConsultationSessionModalProps) {
  // Query encounter by appointment ID or initialEncounterId
  const {
    data: encounterFromApt,
    isLoading: isLoadingAptEncounter,
    refetch: refetchAptEncounter,
  } = useEncounterByAppointmentQuery(appointment?.id, {
    enabled: isOpen && !!appointment?.id,
  });

  const activeEncounterId =
    initialEncounterId || encounterFromApt?.id || "";

  const {
    data: directEncounter,
    isLoading: isLoadingDirectEncounter,
    refetch: refetchDirectEncounter,
  } = useEncounterQuery(activeEncounterId, {
    enabled: isOpen && !!activeEncounterId,
  });

  const encounter: Encounter | null = directEncounter || encounterFromApt || null;
  const isEncounterClosed =
    encounter?.status === "CLOSED" || appointment?.status === "COMPLETED";

  // Active sub-tab
  const [activeTab, setActiveTab] = useState<"soap" | "vitals" | "diagnoses" | "summary">("soap");

  const sessionKey = appointment?.id || activeEncounterId || "";
  const candidateKeys = useMemo(() => {
    return Array.from(
      new Set(
        [appointment?.id, activeEncounterId, initialEncounterId].filter(
          Boolean
        ) as string[]
      )
    );
  }, [appointment?.id, activeEncounterId, initialEncounterId]);

  // Helper to extract the most accurate session timer metrics
  const getStoredMetrics = useCallback(
    (encStartedAt?: string | Date | null) => {
      if (typeof window === "undefined" || candidateKeys.length === 0) {
        return { elapsed: 0, startTimestamp: null };
      }
      const now = Date.now();
      let maxElapsed = 0;
      let earliestStart: number | null = null;

      for (const k of candidateKeys) {
        if (!k) continue;
        const elStr = localStorage.getItem(`vitalcore_session_elapsed_${k}`);
        if (elStr) {
          const val = parseInt(elStr, 10);
          if (!isNaN(val) && val > maxElapsed) maxElapsed = val;
        }
        const stStr = localStorage.getItem(`vitalcore_session_start_${k}`);
        if (stStr) {
          const val = parseInt(stStr, 10);
          if (!isNaN(val) && val > 0 && (!earliestStart || val < earliestStart)) {
            earliestStart = val;
          }
        }
      }

      if (encStartedAt) {
        const dbStart = new Date(encStartedAt).getTime();
        if (!isNaN(dbStart) && dbStart > 0 && (!earliestStart || dbStart < earliestStart)) {
          earliestStart = dbStart;
        }
      }

      if (earliestStart && earliestStart <= now) {
        const computed = Math.floor((now - earliestStart) / 1000);
        const finalElapsed = Math.max(maxElapsed, computed);
        return { elapsed: finalElapsed, startTimestamp: earliestStart };
      }

      if (maxElapsed > 0) {
        const derivedStart = now - maxElapsed * 1000;
        return { elapsed: maxElapsed, startTimestamp: derivedStart };
      }

      return { elapsed: 0, startTimestamp: null };
    },
    [candidateKeys]
  );

  // Session elapsed timer state with initial retrieval from localStorage
  const [sessionDurationSeconds, setSessionDurationSeconds] = useState<number>(() => {
    const keys = [appointment?.id, initialEncounterId].filter(Boolean) as string[];
    if (typeof window === "undefined" || keys.length === 0) return 0;
    let max = 0;
    for (const k of keys) {
      const el = localStorage.getItem(`vitalcore_session_elapsed_${k}`);
      if (el) {
        const v = parseInt(el, 10);
        if (!isNaN(v) && v > max) max = v;
      }
      const st = localStorage.getItem(`vitalcore_session_start_${k}`);
      if (st) {
        const p = parseInt(st, 10);
        if (!isNaN(p) && p > 0) {
          const c = Math.max(0, Math.floor((Date.now() - p) / 1000));
          if (c > max) max = c;
        }
      }
    }
    return max;
  });

  // SOAP State
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [history, setHistory] = useState("");
  const [examinationNotes, setExaminationNotes] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");

  // Vitals State
  const [vitalPulse, setVitalPulse] = useState("");
  const [vitalSystolic, setVitalSystolic] = useState("");
  const [vitalDiastolic, setVitalDiastolic] = useState("");
  const [vitalTemp, setVitalTemp] = useState("");
  const [vitalResp, setVitalResp] = useState("");
  const [vitalSpo2, setVitalSpo2] = useState("");
  const [vitalWeight, setVitalWeight] = useState("");
  const [vitalHeight, setVitalHeight] = useState("");

  // Diagnoses State
  const [diagName, setDiagName] = useState("");
  const [diagCode, setDiagCode] = useState("");
  const [diagType, setDiagType] = useState<"PROVISIONAL" | "FINAL">("PROVISIONAL");
  const [diagIsPrimary, setDiagIsPrimary] = useState(false);
  const [diagNotes, setDiagNotes] = useState("");

  // End Session Confirmation
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  // Sync encounter data into state when loaded, or restore local draft notes
  useEffect(() => {
    if (encounter) {
      setChiefComplaint(
        encounter.chiefComplaint || appointment?.reason || ""
      );
      setHistory(encounter.history || "");
      setExaminationNotes(encounter.examinationNotes || "");
      setAssessment(encounter.assessment || "");
      setPlan(encounter.plan || "");
      setFollowUpDate(
        encounter.followUpDate
          ? new Date(encounter.followUpDate).toISOString().split("T")[0]
          : ""
      );
    } else {
      // Check local draft if encounter notes not yet loaded
      if (sessionKey && typeof window !== "undefined") {
        try {
          const draftStr = localStorage.getItem(`vitalcore_session_draft_${sessionKey}`);
          if (draftStr) {
            const draft = JSON.parse(draftStr);
            if (draft.chiefComplaint) setChiefComplaint(draft.chiefComplaint);
            if (draft.history) setHistory(draft.history);
            if (draft.examinationNotes) setExaminationNotes(draft.examinationNotes);
            if (draft.assessment) setAssessment(draft.assessment);
            if (draft.plan) setPlan(draft.plan);
            if (draft.followUpDate) setFollowUpDate(draft.followUpDate);
            return;
          }
        } catch { }
      }
      if (appointment) {
        setChiefComplaint(appointment.reason || "");
      }
    }
  }, [encounter, appointment, sessionKey]);

  // Persist draft notes as doctor types so reloads retain unsaved progress
  useEffect(() => {
    if (!isOpen || !sessionKey || typeof window === "undefined" || isEncounterClosed) return;
    try {
      const draft = {
        chiefComplaint,
        history,
        examinationNotes,
        assessment,
        plan,
        followUpDate,
      };
      localStorage.setItem(`vitalcore_session_draft_${sessionKey}`, JSON.stringify(draft));
      if (appointment?.id) {
        localStorage.setItem(`vitalcore_session_draft_${appointment.id}`, JSON.stringify(draft));
      }
    } catch { }
  }, [isOpen, sessionKey, appointment?.id, chiefComplaint, history, examinationNotes, assessment, plan, followUpDate, isEncounterClosed]);

  // Synchronize duration immediately whenever modal opens or metrics update
  useEffect(() => {
    if (!isOpen) return;

    if (isEncounterClosed) {
      if (encounter?.startedAt && encounter?.endedAt) {
        const start = new Date(encounter.startedAt).getTime();
        const end = new Date(encounter.endedAt).getTime();
        if (!isNaN(start) && !isNaN(end) && end >= start) {
          setSessionDurationSeconds(Math.floor((end - start) / 1000));
        }
      }
      return;
    }

    const metrics = getStoredMetrics(encounter?.startedAt);
    setSessionDurationSeconds((prev) => Math.max(prev, metrics.elapsed));
  }, [isOpen, isEncounterClosed, encounter?.startedAt, encounter?.endedAt, getStoredMetrics]);

  // Session elapsed timer - persists across reloads and continues seamlessly
  useEffect(() => {
    if (!isOpen || isEncounterClosed || candidateKeys.length === 0) return;

    const metrics = getStoredMetrics(encounter?.startedAt);
    const now = Date.now();
    const startTimestamp =
      metrics.startTimestamp ||
      (metrics.elapsed > 0 ? now - metrics.elapsed * 1000 : now);

    // Persist this startTimestamp to all candidate keys immediately
    for (const k of candidateKeys) {
      localStorage.setItem(`vitalcore_session_start_${k}`, startTimestamp.toString());
    }

    const initialElapsed = Math.max(
      metrics.elapsed,
      Math.floor((now - startTimestamp) / 1000)
    );
    setSessionDurationSeconds(initialElapsed);

    const interval = setInterval(() => {
      const curTime = Date.now();
      const curElapsed = Math.max(
        initialElapsed,
        Math.floor((curTime - startTimestamp) / 1000)
      );
      setSessionDurationSeconds(curElapsed);
      for (const k of candidateKeys) {
        localStorage.setItem(`vitalcore_session_elapsed_${k}`, curElapsed.toString());
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, isEncounterClosed, candidateKeys, encounter?.startedAt, getStoredMetrics]);

  // Mutations
  const updateNotesMutation = useUpdateEncounterNotesMutation(activeEncounterId);
  const recordVitalsMutation = useRecordEncounterVitalsMutation(activeEncounterId);
  const recordDiagnosisMutation = useRecordEncounterDiagnosisMutation(activeEncounterId);
  const closeEncounterMutation = useCloseEncounterMutation();

  // Calculated BMI
  const calculatedBmi = useMemo(() => {
    const weight = parseFloat(vitalWeight);
    const height = parseFloat(vitalHeight);
    if (weight > 0 && height > 0) {
      const heightInMeters = height <= 2.5 ? height : height / 100;
      const val = weight / (heightInMeters * heightInMeters);
      if (Number.isFinite(val) && val > 0) {
        if (val > 200) {
          return `${val.toFixed(1)} (High)`;
        }
        return val.toFixed(1);
      }
    }
    return null;
  }, [vitalWeight, vitalHeight]);

  // Format Elapsed Time
  const formattedDuration = useMemo(() => {
    const mins = Math.floor(sessionDurationSeconds / 60);
    const secs = sessionDurationSeconds % 60;
    const hours = Math.floor(mins / 60);
    if (hours > 0) {
      return `${hours}h ${mins % 60}m ${secs}s`;
    }
    return `${mins}m ${secs < 10 ? "0" : ""}${secs}s`;
  }, [sessionDurationSeconds]);

  // Handlers
  const handleSaveNotes = () => {
    if (!activeEncounterId) {
      toast.error("Encounter ID is missing. Please ensure session was started.");
      return;
    }
    updateNotesMutation.mutate(
      {
        chiefComplaint: chiefComplaint.trim() || undefined,
        history: history.trim() || undefined,
        examinationNotes: examinationNotes.trim() || undefined,
        assessment: assessment.trim() || undefined,
        plan: plan.trim() || undefined,
        followUpDate: followUpDate ? new Date(followUpDate).toISOString() : undefined,
      },
      {
        onSuccess: () => {
          refetchAptEncounter();
          refetchDirectEncounter();
        },
      }
    );
  };

  const handleRecordVitals = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEncounterId) {
      toast.error("Encounter not initialized.");
      return;
    }

    const rawHeight = vitalHeight ? parseFloat(vitalHeight) : undefined;
    const normalizedHeight =
      rawHeight !== undefined && rawHeight > 0 && rawHeight <= 2.5
        ? Number((rawHeight * 100).toFixed(1))
        : rawHeight;

    recordVitalsMutation.mutate(
      {
        patientId: appointment?.patientId || encounter?.patientId,
        pulse: vitalPulse ? parseInt(vitalPulse) : undefined,
        systolic: vitalSystolic ? parseInt(vitalSystolic) : undefined,
        diastolic: vitalDiastolic ? parseInt(vitalDiastolic) : undefined,
        temperature: vitalTemp ? parseFloat(vitalTemp) : undefined,
        respiration: vitalResp ? parseInt(vitalResp) : undefined,
        spo2: vitalSpo2 ? parseInt(vitalSpo2) : undefined,
        weightKg: vitalWeight ? parseFloat(vitalWeight) : undefined,
        heightCm: normalizedHeight,
      },
      {
        onSuccess: () => {
          setVitalPulse("");
          setVitalSystolic("");
          setVitalDiastolic("");
          setVitalTemp("");
          setVitalResp("");
          setVitalSpo2("");
          setVitalWeight("");
          setVitalHeight("");
          refetchAptEncounter();
          refetchDirectEncounter();
        },
      }
    );
  };

  const handleRecordDiagnosis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEncounterId) {
      toast.error("Encounter not initialized.");
      return;
    }
    if (!diagName.trim()) {
      toast.error("Please enter a diagnosis description or title.");
      return;
    }

    recordDiagnosisMutation.mutate(
      {
        name: diagName.trim(),
        code: diagCode.trim() || undefined,
        type: diagType,
        isPrimary: diagIsPrimary,
        notes: diagNotes.trim() || undefined,
      },
      {
        onSuccess: () => {
          setDiagName("");
          setDiagCode("");
          setDiagNotes("");
          setDiagIsPrimary(false);
          refetchAptEncounter();
          refetchDirectEncounter();
        },
      }
    );
  };

  const handleEndSession = () => {
    if (!activeEncounterId) {
      toast.error("Encounter not found to close.");
      return;
    }

    // Auto-save any notes currently in form before closing
    if (chiefComplaint || history || examinationNotes || assessment || plan) {
      updateNotesMutation.mutate({
        chiefComplaint: chiefComplaint.trim() || undefined,
        history: history.trim() || undefined,
        examinationNotes: examinationNotes.trim() || undefined,
        assessment: assessment.trim() || undefined,
        plan: plan.trim() || undefined,
        followUpDate: followUpDate ? new Date(followUpDate).toISOString() : undefined,
      });
    }

    closeEncounterMutation.mutate(activeEncounterId, {
      onSuccess: () => {
        // Clean up session timers and drafts
        if (typeof window !== "undefined") {
          for (const k of candidateKeys) {
            localStorage.removeItem(`vitalcore_session_start_${k}`);
            localStorage.removeItem(`vitalcore_session_elapsed_${k}`);
            localStorage.removeItem(`vitalcore_session_draft_${k}`);
          }
          localStorage.removeItem("vitalcore_active_consultation_session");
        }
        setShowEndConfirm(false);
        onClose();
        if (onSessionEnded) onSessionEnded();
      },
    });
  };

  // Patient Info
  const patient = appointment?.patient || encounter?.patient;
  const patientName = patient
    ? `${patient.firstName || ""} ${patient.lastName || ""}`.trim()
    : "Unknown Patient";
  const patientInitials = patient
    ? `${patient.firstName?.[0] || ""}${patient.lastName?.[0] || ""}`.toUpperCase()
    : "PT";

  const vitalSignsList = encounter?.vitalSigns || [];
  const diagnosesList = encounter?.diagnoses || [];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-6xl max-w-6xl w-[95vw] max-h-[92vh] flex flex-col p-0 overflow-hidden rounded-2xl border border-border/80 shadow-2xl bg-card">
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-sky-600/10 via-teal-600/10 to-indigo-600/10 border-b border-border/60 p-5 shrink-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            {/* Patient Identity */}
            <div className="flex items-center gap-3.5">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-600 text-white font-bold text-base shadow-md ring-2 ring-white/20">
                {patientInitials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg text-foreground tracking-tight">
                    {patientName}
                  </h3>
                  <Badge
                    variant="outline"
                    className="font-mono text-[11px] font-semibold bg-background/80"
                  >
                    MRN: {patient?.medicalRecordNo || "N/A"}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mt-1">
                  {patient?.gender && (
                    <span className="capitalize">{patient.gender.toLowerCase()}</span>
                  )}
                  {patient?.dateOfBirth && (
                    <span>
                      DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}
                    </span>
                  )}
                  {patient?.phone && <span>Tel: {patient.phone}</span>}
                  <span className="flex items-center gap-1 text-foreground font-medium">
                    <MapPin className="size-3 text-sky-500" />
                    {appointment?.location?.name || "Main Clinic"}
                    {appointment?.department?.name && ` • ${appointment.department.name}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Session Timer & Status */}
            <div className="flex items-center gap-2.5">
              {!isEncounterClosed ? (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300">
                  <span className="relative flex size-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full size-2.5 bg-amber-500"></span>
                  </span>
                  <div className="text-left">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider leading-none">
                      In Session
                    </span>
                    <span className="text-xs font-mono font-bold">
                      {formattedDuration}
                    </span>
                  </div>
                </div>
              ) : (
                <Badge
                  variant="outline"
                  className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-semibold px-3 py-1 text-xs gap-1"
                >
                  <CheckCircle2 className="size-3.5" />
                  Encounter Completed
                </Badge>
              )}

              {!isEncounterClosed && (
                <Button
                  size="sm"
                  className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-sm gap-1.5 h-9 rounded-xl"
                  onClick={() => setShowEndConfirm(true)}
                >
                  <CheckCircle2 className="size-3.5" />
                  End Session
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Workspace Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <Tabs
            value={activeTab}
            onValueChange={(val) => setActiveTab(val as any)}
            className="w-full"
          >
            <TabsList className="grid grid-cols-4 w-full h-11 bg-muted/60 p-1 rounded-xl">
              <TabsTrigger
                value="soap"
                className="rounded-lg text-xs font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <FileText className="size-3.5" />
                SOAP Notes
              </TabsTrigger>
              <TabsTrigger
                value="vitals"
                className="rounded-lg text-xs font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <Activity className="size-3.5" />
                Vitals ({vitalSignsList.length})
              </TabsTrigger>
              <TabsTrigger
                value="diagnoses"
                className="rounded-lg text-xs font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <Stethoscope className="size-3.5" />
                Diagnoses ({diagnosesList.length})
              </TabsTrigger>
              <TabsTrigger
                value="summary"
                className="rounded-lg text-xs font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                <ClipboardList className="size-3.5" />
                Summary Review
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: SOAP CLINICAL NOTES */}
            <TabsContent value="soap" className="space-y-4 pt-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Chief Complaint */}
                <div className="space-y-1.5 md:col-span-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Sparkles className="size-3.5 text-sky-500" />
                    Chief Complaint / Reason for Visit
                  </Label>
                  <Input
                    placeholder="e.g. Persistent dry cough, fever for 4 days, chest discomfort..."
                    value={chiefComplaint}
                    disabled={isEncounterClosed}
                    onChange={(e) => setChiefComplaint(e.target.value)}
                    className="h-9 text-xs rounded-xl"
                  />
                </div>

                {/* Subjective */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <span className="rounded bg-sky-500/20 text-sky-700 dark:text-sky-300 font-bold px-1.5 py-0.5 text-[10px]">
                      S
                    </span>
                    Subjective (History of Present Illness)
                  </Label>
                  <Textarea
                    placeholder="Patient reports onset of symptoms 4 days ago, worsening at night. Denies shortness of breath..."
                    rows={5}
                    value={history}
                    disabled={isEncounterClosed}
                    onChange={(e) => setHistory(e.target.value)}
                    className="text-xs rounded-xl resize-none"
                  />
                </div>

                {/* Objective */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <span className="rounded bg-teal-500/20 text-teal-700 dark:text-teal-300 font-bold px-1.5 py-0.5 text-[10px]">
                      O
                    </span>
                    Objective (Physical Examination)
                  </Label>
                  <Textarea
                    placeholder="Chest clear on auscultation bilaterally. Throat mildly erythematous without exudate. Abdomen soft..."
                    rows={5}
                    value={examinationNotes}
                    disabled={isEncounterClosed}
                    onChange={(e) => setExaminationNotes(e.target.value)}
                    className="text-xs rounded-xl resize-none"
                  />
                </div>

                {/* Assessment */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <span className="rounded bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold px-1.5 py-0.5 text-[10px]">
                      A
                    </span>
                    Assessment (Clinical Impression)
                  </Label>
                  <Textarea
                    placeholder="Acute upper respiratory tract infection. Differential: mild bronchitis..."
                    rows={5}
                    value={assessment}
                    disabled={isEncounterClosed}
                    onChange={(e) => setAssessment(e.target.value)}
                    className="text-xs rounded-xl resize-none"
                  />
                </div>

                {/* Plan */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <span className="rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold px-1.5 py-0.5 text-[10px]">
                      P
                    </span>
                    Plan & Recommendations
                  </Label>
                  <Textarea
                    placeholder="1. Prescribe analgesics and saline gargle&#10;2. Adequate hydration and rest&#10;3. Follow up if fever persists beyond 48 hours..."
                    rows={5}
                    value={plan}
                    disabled={isEncounterClosed}
                    onChange={(e) => setPlan(e.target.value)}
                    className="text-xs rounded-xl resize-none"
                  />
                </div>

                {/* Follow up Date */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-sky-500" />
                    Recommended Follow-up Date
                  </Label>
                  <Input
                    type="date"
                    value={followUpDate}
                    disabled={isEncounterClosed}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="h-9 text-xs rounded-xl"
                  />
                </div>
              </div>

              {!isEncounterClosed && (
                <div className="flex justify-end pt-2">
                  <Button
                    onClick={handleSaveNotes}
                    disabled={updateNotesMutation.isPending}
                    className="bg-sky-600 hover:bg-sky-700 text-white text-xs gap-1.5 h-9 rounded-xl shadow-xs"
                  >
                    <Save className="size-3.5" />
                    {updateNotesMutation.isPending ? "Saving..." : "Save Clinical Notes"}
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* TAB 2: VITALS & TRIAGE */}
            <TabsContent value="vitals" className="space-y-4 pt-3">
              {/* Record Form */}
              {!isEncounterClosed && (
                <Card className="rounded-xl border border-border/70 bg-muted/20">
                  <CardContent className="p-4">
                    <form onSubmit={handleRecordVitals} className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-border/40">
                        <span className="font-bold text-xs uppercase tracking-wider text-foreground flex items-center gap-1.5">
                          <Activity className="size-4 text-teal-500" />
                          Record Clinical Vitals
                        </span>
                        {calculatedBmi && (
                          <Badge
                            variant="outline"
                            className="bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30 text-xs font-mono font-bold"
                          >
                            Calculated BMI: {calculatedBmi} kg/m²
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            Pulse (bpm)
                          </Label>
                          <Input
                            type="number"
                            placeholder="72"
                            value={vitalPulse}
                            onChange={(e) => setVitalPulse(e.target.value)}
                            className="h-8 text-xs rounded-lg"
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            BP (Systolic / Diastolic)
                          </Label>
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              placeholder="120"
                              value={vitalSystolic}
                              onChange={(e) => setVitalSystolic(e.target.value)}
                              className="h-8 text-xs rounded-lg"
                            />
                            <span className="text-muted-foreground text-xs">/</span>
                            <Input
                              type="number"
                              placeholder="80"
                              value={vitalDiastolic}
                              onChange={(e) => setVitalDiastolic(e.target.value)}
                              className="h-8 text-xs rounded-lg"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            Temp (°C)
                          </Label>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="36.8"
                            value={vitalTemp}
                            onChange={(e) => setVitalTemp(e.target.value)}
                            className="h-8 text-xs rounded-lg"
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            Respiration (/min)
                          </Label>
                          <Input
                            type="number"
                            placeholder="16"
                            value={vitalResp}
                            onChange={(e) => setVitalResp(e.target.value)}
                            className="h-8 text-xs rounded-lg"
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            SpO2 (%)
                          </Label>
                          <Input
                            type="number"
                            placeholder="98"
                            value={vitalSpo2}
                            onChange={(e) => setVitalSpo2(e.target.value)}
                            className="h-8 text-xs rounded-lg"
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            Weight (kg)
                          </Label>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="70"
                            value={vitalWeight}
                            onChange={(e) => setVitalWeight(e.target.value)}
                            className="h-8 text-xs rounded-lg"
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            Height (cm)
                          </Label>
                          <Input
                            type="number"
                            placeholder="175"
                            value={vitalHeight}
                            onChange={(e) => setVitalHeight(e.target.value)}
                            className="h-8 text-xs rounded-lg"
                          />
                        </div>

                        <div className="flex items-end">
                          <Button
                            type="submit"
                            size="sm"
                            disabled={recordVitalsMutation.isPending}
                            className="w-full h-8 bg-teal-600 hover:bg-teal-700 text-white text-xs rounded-lg gap-1 shadow-xs"
                          >
                            <Plus className="size-3" />
                            {recordVitalsMutation.isPending ? "Adding..." : "Add Vitals"}
                          </Button>
                        </div>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}

              {/* Recorded Vitals Table */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Recorded Encounter Vitals ({vitalSignsList.length})
                </span>

                {vitalSignsList.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border/80 p-6 text-center text-xs text-muted-foreground">
                    No vital signs recorded for this consultation yet. Use the form above to record readings.
                  </div>
                ) : (
                  <div className="rounded-xl border border-border/70 overflow-hidden bg-card/50">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-muted/50 text-[11px] text-muted-foreground uppercase border-b border-border/60">
                        <tr>
                          <th className="px-3 py-2">Time</th>
                          <th className="px-3 py-2">Pulse</th>
                          <th className="px-3 py-2">Blood Pressure</th>
                          <th className="px-3 py-2">Temp</th>
                          <th className="px-3 py-2">SpO2</th>
                          <th className="px-3 py-2">Resp</th>
                          <th className="px-3 py-2">BMI</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40 font-mono">
                        {vitalSignsList.map((v, i) => (
                          <tr key={v.id || i} className="hover:bg-muted/20">
                            <td className="px-3 py-2 text-foreground">
                              {v.recordedAt
                                ? new Date(v.recordedAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                                : "Now"}
                            </td>
                            <td className="px-3 py-2">
                              {v.pulse ?? v.heartRate ? `${v.pulse ?? v.heartRate} bpm` : "—"}
                            </td>
                            <td className="px-3 py-2">
                              {v.systolic ?? v.systolicBp
                                ? `${v.systolic ?? v.systolicBp}/${v.diastolic ?? v.diastolicBp} mmHg`
                                : "—"}
                            </td>
                            <td className="px-3 py-2">
                              {v.temperature ? `${v.temperature} °C` : "—"}
                            </td>
                            <td className="px-3 py-2">
                              {v.spo2 ?? v.oxygenSaturation
                                ? `${v.spo2 ?? v.oxygenSaturation}%`
                                : "—"}
                            </td>
                            <td className="px-3 py-2">
                              {v.respiration ?? v.respiratoryRate
                                ? `${v.respiration ?? v.respiratoryRate}/min`
                                : "—"}
                            </td>
                            <td className="px-3 py-2 font-bold text-foreground">
                              {v.bmi ? `${v.bmi}` : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* TAB 3: DIAGNOSES */}
            <TabsContent value="diagnoses" className="space-y-4 pt-3">
              {/* Add Diagnosis Form */}
              {!isEncounterClosed && (
                <Card className="rounded-xl border border-border/70 bg-muted/20">
                  <CardContent className="p-4">
                    <form onSubmit={handleRecordDiagnosis} className="space-y-3">
                      <span className="font-bold text-xs uppercase tracking-wider text-foreground flex items-center gap-1.5 pb-2 border-b border-border/40">
                        <Stethoscope className="size-4 text-sky-500" />
                        Add Clinical Diagnosis
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1 sm:col-span-2">
                          <Label className="text-[11px] text-muted-foreground">
                            Diagnosis Description / Title *
                          </Label>
                          <Input
                            required
                            placeholder="e.g. Acute upper respiratory tract infection"
                            value={diagName}
                            onChange={(e) => setDiagName(e.target.value)}
                            className="h-8 text-xs rounded-lg"
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            ICD Code (Optional)
                          </Label>
                          <Input
                            placeholder="e.g. J06.9"
                            value={diagCode}
                            onChange={(e) => setDiagCode(e.target.value)}
                            className="h-8 text-xs rounded-lg font-mono uppercase"
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            Classification
                          </Label>
                          <Select
                            value={diagType}
                            onValueChange={(val: any) => setDiagType(val)}
                          >
                            <SelectTrigger className="h-8 text-xs rounded-lg">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PROVISIONAL">Provisional</SelectItem>
                              <SelectItem value="FINAL">Final</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <Label className="text-[11px] text-muted-foreground">
                            Notes / Severity
                          </Label>
                          <Input
                            placeholder="Mild symptoms, secondary to seasonal exposure..."
                            value={diagNotes}
                            onChange={(e) => setDiagNotes(e.target.value)}
                            className="h-8 text-xs rounded-lg"
                          />
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                          <Checkbox
                            id="primaryDiag"
                            checked={diagIsPrimary}
                            onCheckedChange={(c) => setDiagIsPrimary(!!c)}
                          />
                          <Label
                            htmlFor="primaryDiag"
                            className="text-xs font-semibold cursor-pointer"
                          >
                            Primary Diagnosis
                          </Label>
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <Button
                          type="submit"
                          size="sm"
                          disabled={recordDiagnosisMutation.isPending}
                          className="h-8 bg-sky-600 hover:bg-sky-700 text-white text-xs rounded-lg gap-1 shadow-xs"
                        >
                          <Plus className="size-3" />
                          {recordDiagnosisMutation.isPending ? "Adding..." : "Add Diagnosis"}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}

              {/* Recorded Diagnoses List */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Recorded Diagnoses ({diagnosesList.length})
                </span>

                {diagnosesList.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border/80 p-6 text-center text-xs text-muted-foreground">
                    No diagnoses attached to this encounter yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {diagnosesList.map((d, i) => (
                      <Card
                        key={d.id || i}
                        className="rounded-xl border border-border/70 bg-card p-3 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h5 className="font-bold text-xs text-foreground">
                                {d.name || d.diagnosisName}
                              </h5>
                              {d.isPrimary && (
                                <Badge className="bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/30 text-[9px] px-1.5 py-0 rounded">
                                  Primary
                                </Badge>
                              )}
                              <Badge
                                variant="outline"
                                className="text-[9px] px-1.5 py-0 rounded"
                              >
                                {d.type || "PROVISIONAL"}
                              </Badge>
                            </div>
                            {(d.code || d.diagnosisCode) && (
                              <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                                ICD Code: {d.code || d.diagnosisCode}
                              </p>
                            )}
                            {d.notes && (
                              <p className="text-[11px] text-muted-foreground mt-1 bg-muted/30 p-1.5 rounded-md">
                                {d.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* TAB 4: SUMMARY REVIEW */}
            <TabsContent value="summary" className="space-y-3 pt-3">
              <div className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-foreground">
                  Consultation Summary
                </h4>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-muted-foreground">Chief Complaint: </span>
                    <span className="text-foreground">{chiefComplaint || "None documented"}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">Assessment: </span>
                    <span className="text-foreground">{assessment || "None documented"}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">Plan: </span>
                    <span className="text-foreground">{plan || "None documented"}</span>
                  </div>
                  {followUpDate && (
                    <div>
                      <span className="font-semibold text-muted-foreground">Follow-up: </span>
                      <span className="text-foreground">{followUpDate}</span>
                    </div>
                  )}
                  <div>
                    <span className="font-semibold text-muted-foreground">Diagnoses: </span>
                    <span className="text-foreground">
                      {diagnosesList.length > 0
                        ? diagnosesList.map((d) => d.name).join(", ")
                        : "None documented"}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">Vitals Recorded: </span>
                    <span className="text-foreground">
                      {vitalSignsList.length > 0
                        ? `${vitalSignsList.length} reading(s)`
                        : "None recorded"}
                    </span>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer */}
        <div className="bg-muted/40 border-t border-border/60 p-4 flex items-center justify-between gap-3 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs rounded-xl h-9"
          >
            {isEncounterClosed ? "Close" : "Minimize / Keep in Session"}
          </Button>

          {!isEncounterClosed && (
            <Button
              size="sm"
              className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl h-9 gap-1.5 shadow-sm"
              onClick={() => setShowEndConfirm(true)}
            >
              <CheckCircle2 className="size-4" />
              End Session with Patient
            </Button>
          )}
        </div>

        {/* Confirmation Modal to End Session */}
        {showEndConfirm && (
          <div className="absolute inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4">
            <Card className="max-w-md w-full rounded-2xl border border-border shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600">
                  <CheckCircle2 className="size-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground">
                    End Consultation Session?
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    This will mark the appointment as COMPLETED, record the checkout timestamp, and close the encounter.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-muted/40 p-3 text-xs space-y-1 text-muted-foreground">
                <p>• Patient: <strong className="text-foreground">{patientName}</strong></p>
                <p>• Total Elapsed Duration: <strong className="text-foreground font-mono">{formattedDuration}</strong></p>
                <p>• Diagnoses Attached: <strong className="text-foreground">{diagnosesList.length}</strong></p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={closeEncounterMutation.isPending}
                  onClick={() => setShowEndConfirm(false)}
                  className="rounded-xl text-xs h-8"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  disabled={closeEncounterMutation.isPending}
                  onClick={handleEndSession}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl h-8 gap-1.5 shadow-xs"
                >
                  {closeEncounterMutation.isPending ? "Ending Session..." : "Confirm & Complete"}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
