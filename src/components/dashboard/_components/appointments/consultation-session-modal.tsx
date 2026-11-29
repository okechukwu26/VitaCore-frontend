"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import {
  Activity,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  MapPin,
  Microscope,
  Phone,
  Pill,
  Plus,
  Save,
  Sparkles,
  Stethoscope,
  Timer,
  User,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

import type { Appointment } from "@/interface/appointment";
import type { Encounter } from "@/interface/encounter";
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
import { PrescriptionModal } from "@/components/dashboard/_components/doctor/prescription-modal";
import { DiagnosticOrderModal } from "@/components/dashboard/_components/doctor/diagnostic-order-modal";

interface ConsultationSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  encounterId?: string | null;
  onSessionEnded?: () => void;
}

type TabKey = "soap" | "vitals" | "diagnoses";

const TABS: { key: TabKey; label: string; icon: typeof FileText }[] = [
  { key: "soap", label: "SOAP Notes", icon: FileText },
  { key: "vitals", label: "Vitals", icon: Activity },
  { key: "diagnoses", label: "Diagnoses", icon: Stethoscope },
];

function FieldLabel({
  children,
  badge,
  badgeClass,
}: {
  children: React.ReactNode;
  badge?: string;
  badgeClass?: string;
}) {
  return (
    <Label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      {badge && (
        <span
          className={cn(
            "inline-flex size-5 items-center justify-center rounded text-xs font-semibold",
            badgeClass,
          )}
        >
          {badge}
        </span>
      )}
      {children}
    </Label>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs font-medium text-muted-foreground">
        {label}
      </p>
      <p className="line-clamp-3 text-sm text-foreground">{value}</p>
    </div>
  );
}

export function ConsultationSessionModal({
  isOpen,
  onClose,
  appointment,
  encounterId: initialEncounterId,
  onSessionEnded,
}: ConsultationSessionModalProps) {
  const { data: encounterFromApt, refetch: refetchAptEncounter } =
    useEncounterByAppointmentQuery(appointment?.id, {
      enabled: isOpen && !!appointment?.id,
    });

  const activeEncounterId = initialEncounterId || encounterFromApt?.id || "";

  const { data: directEncounter, refetch: refetchDirectEncounter } =
    useEncounterQuery(activeEncounterId, {
      enabled: isOpen && !!activeEncounterId,
    });

  const encounter: Encounter | null =
    directEncounter || encounterFromApt || null;
  const isEncounterClosed =
    encounter?.status === "CLOSED" || appointment?.status === "COMPLETED";

  const [activeTab, setActiveTab] = useState<TabKey>("soap");

  const sessionKey = appointment?.id || activeEncounterId || "";
  const candidateKeys = useMemo(() => {
    return Array.from(
      new Set(
        [appointment?.id, activeEncounterId, initialEncounterId].filter(
          Boolean,
        ) as string[],
      ),
    );
  }, [appointment?.id, activeEncounterId, initialEncounterId]);

  const getStoredMetrics = useCallback(
    (encStartedAt?: string | Date | null) => {
      if (typeof window === "undefined" || candidateKeys.length === 0) {
        return { elapsed: 0, startTimestamp: null as number | null };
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
          if (
            !isNaN(val) &&
            val > 0 &&
            (!earliestStart || val < earliestStart)
          ) {
            earliestStart = val;
          }
        }
      }

      if (encStartedAt) {
        const dbStart = new Date(encStartedAt).getTime();
        if (
          !isNaN(dbStart) &&
          dbStart > 0 &&
          (!earliestStart || dbStart < earliestStart)
        ) {
          earliestStart = dbStart;
        }
      }

      if (earliestStart && earliestStart <= now) {
        const computed = Math.floor((now - earliestStart) / 1000);
        return {
          elapsed: Math.max(maxElapsed, computed),
          startTimestamp: earliestStart,
        };
      }

      if (maxElapsed > 0) {
        return { elapsed: maxElapsed, startTimestamp: now - maxElapsed * 1000 };
      }

      return { elapsed: 0, startTimestamp: null as number | null };
    },
    [candidateKeys],
  );

  const [sessionDurationSeconds, setSessionDurationSeconds] = useState<number>(
    () => {
      const keys = [appointment?.id, initialEncounterId].filter(
        Boolean,
      ) as string[];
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
    },
  );

  // SOAP
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [history, setHistory] = useState("");
  const [examinationNotes, setExaminationNotes] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");

  // Vitals
  const [vitalPulse, setVitalPulse] = useState("");
  const [vitalSystolic, setVitalSystolic] = useState("");
  const [vitalDiastolic, setVitalDiastolic] = useState("");
  const [vitalTemp, setVitalTemp] = useState("");
  const [vitalResp, setVitalResp] = useState("");
  const [vitalSpo2, setVitalSpo2] = useState("");
  const [vitalWeight, setVitalWeight] = useState("");
  const [vitalHeight, setVitalHeight] = useState("");

  // Diagnoses
  const [diagName, setDiagName] = useState("");
  const [diagCode, setDiagCode] = useState("");
  const [diagType, setDiagType] = useState<"PROVISIONAL" | "FINAL">(
    "PROVISIONAL",
  );
  const [diagIsPrimary, setDiagIsPrimary] = useState(false);
  const [diagNotes, setDiagNotes] = useState("");

  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [isPrescriptionOpen, setIsPrescriptionOpen] = useState(false);
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);

  // Sync encounter -> form, or restore local draft
  useEffect(() => {
    if (encounter) {
      setChiefComplaint(encounter.chiefComplaint || appointment?.reason || "");
      setHistory(encounter.history || "");
      setExaminationNotes(encounter.examinationNotes || "");
      setAssessment(encounter.assessment || "");
      setPlan(encounter.plan || "");
      setFollowUpDate(
        encounter.followUpDate
          ? new Date(encounter.followUpDate).toISOString().split("T")[0]
          : "",
      );
    } else {
      if (sessionKey && typeof window !== "undefined") {
        try {
          const draftStr = localStorage.getItem(
            `vitalcore_session_draft_${sessionKey}`,
          );
          if (draftStr) {
            const draft = JSON.parse(draftStr);
            if (draft.chiefComplaint) setChiefComplaint(draft.chiefComplaint);
            if (draft.history) setHistory(draft.history);
            if (draft.examinationNotes)
              setExaminationNotes(draft.examinationNotes);
            if (draft.assessment) setAssessment(draft.assessment);
            if (draft.plan) setPlan(draft.plan);
            if (draft.followUpDate) setFollowUpDate(draft.followUpDate);
            return;
          }
        } catch {}
      }
      if (appointment) {
        setChiefComplaint(appointment.reason || "");
      }
    }
  }, [encounter, appointment, sessionKey]);

  // Persist draft
  useEffect(() => {
    if (
      !isOpen ||
      !sessionKey ||
      typeof window === "undefined" ||
      isEncounterClosed
    )
      return;
    try {
      const draft = {
        chiefComplaint,
        history,
        examinationNotes,
        assessment,
        plan,
        followUpDate,
      };
      localStorage.setItem(
        `vitalcore_session_draft_${sessionKey}`,
        JSON.stringify(draft),
      );
      if (appointment?.id) {
        localStorage.setItem(
          `vitalcore_session_draft_${appointment.id}`,
          JSON.stringify(draft),
        );
      }
    } catch {}
  }, [
    isOpen,
    sessionKey,
    appointment?.id,
    chiefComplaint,
    history,
    examinationNotes,
    assessment,
    plan,
    followUpDate,
    isEncounterClosed,
  ]);

  // Sync duration on open / metrics change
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
  }, [
    isOpen,
    isEncounterClosed,
    encounter?.startedAt,
    encounter?.endedAt,
    getStoredMetrics,
  ]);

  // Live timer
  useEffect(() => {
    if (!isOpen || isEncounterClosed || candidateKeys.length === 0) return;

    const metrics = getStoredMetrics(encounter?.startedAt);
    const now = Date.now();
    const startTimestamp =
      metrics.startTimestamp ||
      (metrics.elapsed > 0 ? now - metrics.elapsed * 1000 : now);

    for (const k of candidateKeys) {
      localStorage.setItem(
        `vitalcore_session_start_${k}`,
        startTimestamp.toString(),
      );
    }

    const initialElapsed = Math.max(
      metrics.elapsed,
      Math.floor((now - startTimestamp) / 1000),
    );
    setSessionDurationSeconds(initialElapsed);

    const interval = setInterval(() => {
      const curElapsed = Math.max(
        initialElapsed,
        Math.floor((Date.now() - startTimestamp) / 1000),
      );
      setSessionDurationSeconds(curElapsed);
      for (const k of candidateKeys) {
        localStorage.setItem(
          `vitalcore_session_elapsed_${k}`,
          curElapsed.toString(),
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [
    isOpen,
    isEncounterClosed,
    candidateKeys,
    encounter?.startedAt,
    getStoredMetrics,
  ]);

  // Mutations
  const updateNotesMutation =
    useUpdateEncounterNotesMutation(activeEncounterId);
  const recordVitalsMutation =
    useRecordEncounterVitalsMutation(activeEncounterId);
  const recordDiagnosisMutation =
    useRecordEncounterDiagnosisMutation(activeEncounterId);
  const closeEncounterMutation = useCloseEncounterMutation();

  const calculatedBmi = useMemo(() => {
    const weight = parseFloat(vitalWeight);
    const height = parseFloat(vitalHeight);
    if (weight > 0 && height > 0) {
      const heightInMeters = height <= 2.5 ? height : height / 100;
      const val = weight / (heightInMeters * heightInMeters);
      if (Number.isFinite(val) && val > 0) {
        return val > 200 ? `${val.toFixed(1)} (High)` : val.toFixed(1);
      }
    }
    return null;
  }, [vitalWeight, vitalHeight]);

  const formattedDuration = useMemo(() => {
    const mins = Math.floor(sessionDurationSeconds / 60);
    const secs = sessionDurationSeconds % 60;
    const hours = Math.floor(mins / 60);
    if (hours > 0) return `${hours}h ${mins % 60}m ${secs}s`;
    return `${mins}m ${secs < 10 ? "0" : ""}${secs}s`;
  }, [sessionDurationSeconds]);

  // Handlers
  const buildNotesPayload = () => ({
    chiefComplaint: chiefComplaint.trim() || undefined,
    history: history.trim() || undefined,
    examinationNotes: examinationNotes.trim() || undefined,
    assessment: assessment.trim() || undefined,
    plan: plan.trim() || undefined,
    followUpDate: followUpDate
      ? new Date(followUpDate).toISOString()
      : undefined,
  });

  const handleSaveNotes = () => {
    if (!activeEncounterId) {
      toast.error(
        "Encounter ID is missing. Please ensure session was started.",
      );
      return;
    }
    updateNotesMutation.mutate(buildNotesPayload(), {
      onSuccess: () => {
        refetchAptEncounter();
        refetchDirectEncounter();
      },
    });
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
      },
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
      },
    );
  };

  const handleEndSession = () => {
    if (!activeEncounterId) {
      toast.error("Encounter not found to close.");
      return;
    }

    if (chiefComplaint || history || examinationNotes || assessment || plan) {
      updateNotesMutation.mutate(buildNotesPayload());
    }

    closeEncounterMutation.mutate(activeEncounterId, {
      onSuccess: () => {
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

  // Patient info
  const patient = appointment?.patient || encounter?.patient;
  const patientName = patient
    ? `${patient.firstName || ""} ${patient.lastName || ""}`.trim()
    : "Unknown Patient";
  const patientInitials = patient
    ? `${patient.firstName?.[0] || ""}${patient.lastName?.[0] || ""}`.toUpperCase()
    : "PT";

  const vitalSignsList = encounter?.vitalSigns || [];
  const diagnosesList = encounter?.diagnoses || [];

  const tabCount = (key: TabKey) =>
    key === "vitals"
      ? vitalSignsList.length
      : key === "diagnoses"
        ? diagnosesList.length
        : null;

  const inputCls = "h-10 rounded-lg text-sm";
  const textareaCls = "resize-none rounded-lg text-sm leading-relaxed";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex h-[92vh] w-[95vw] max-w-6xl flex-col gap-0 overflow-hidden rounded-lg border border-border bg-background p-0 sm:max-w-6xl">
        <DialogTitle className="sr-only">Consultation session</DialogTitle>
        <DialogDescription className="sr-only">
          Document SOAP notes, vitals and diagnoses for {patientName}.
        </DialogDescription>

        {/* ───────── Header ───────── */}
        <header className="shrink-0 border-b border-border bg-card px-5 py-4 pr-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary text-base font-bold text-primary-foreground">
                {patientInitials}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-lg font-bold tracking-tight text-foreground">
                    {patientName}
                  </h3>
                  <Badge
                    variant="outline"
                    className="border-border bg-muted font-mono text-xs font-semibold text-foreground"
                  >
                    MRN: {patient?.medicalRecordNo || "N/A"}
                  </Badge>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  {patient?.gender && (
                    <span className="flex items-center gap-1 capitalize">
                      <User className="size-3.5" />
                      {patient.gender.toLowerCase()}
                    </span>
                  )}
                  {patient?.dateOfBirth && (
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3.5" />
                      {new Date(patient.dateOfBirth).toLocaleDateString()}
                    </span>
                  )}
                  {patient?.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="size-3.5" />
                      {patient.phone}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {appointment?.location?.name || "Main Clinic"}
                    {appointment?.department?.name &&
                      ` · ${appointment.department.name}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Status */}
            {!isEncounterClosed ? (
              <div className="flex items-center gap-3 rounded-lg border border-warning bg-warning-subtle px-3.5 py-2">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-warning opacity-60" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-warning" />
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-medium text-muted-foreground">
                    In session
                  </p>
                  <p className="flex items-center gap-1 font-mono text-sm font-bold text-foreground">
                    <Timer className="size-3.5" />
                    {formattedDuration}
                  </p>
                </div>
              </div>
            ) : (
              <Badge
                variant="outline"
                className="gap-1.5 border-success bg-success-subtle px-3 py-1.5 text-sm font-semibold text-foreground"
              >
                <CheckCircle2 className="size-4 text-success" />
                Encounter completed
                {sessionDurationSeconds > 0 && (
                  <span className="font-mono text-xs font-normal text-muted-foreground">
                    · {formattedDuration}
                  </span>
                )}
              </Badge>
            )}
          </div>
        </header>

        {/* ───────── Body ───────── */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Main column */}
          <main className="flex min-h-0 min-w-0 flex-1 flex-col">
            {/* Tab bar */}
            <nav
              role="tablist"
              className="flex shrink-0 gap-1 border-b border-border bg-card px-5"
            >
              {TABS.map(({ key, label, icon: Icon }) => {
                const active = activeTab === key;
                const count = tabCount(key);
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(key)}
                    className={cn(
                      "-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors",
                      active
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                    {label}
                    {count !== null && (
                      <span
                        className={cn(
                          "rounded-md px-1.5 py-0.5 text-xs font-medium leading-none",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              {/* SOAP */}
              {activeTab === "soap" && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2 md:col-span-2">
                    <FieldLabel>
                      <Sparkles className="size-3.5 text-info" />
                      Chief complaint / reason for visit
                    </FieldLabel>
                    <Input
                      placeholder="e.g. Persistent dry cough, fever for 4 days..."
                      value={chiefComplaint}
                      disabled={isEncounterClosed}
                      onChange={(e) => setChiefComplaint(e.target.value)}
                      className={inputCls}
                    />
                  </div>

                  <div className="space-y-2">
                    <FieldLabel badge="S" badgeClass="bg-info-subtle text-info">
                      Subjective · History of present illness
                    </FieldLabel>
                    <Textarea
                      placeholder="Patient reports onset of symptoms 4 days ago, worsening at night..."
                      rows={6}
                      value={history}
                      disabled={isEncounterClosed}
                      onChange={(e) => setHistory(e.target.value)}
                      className={textareaCls}
                    />
                  </div>

                  <div className="space-y-2">
                    <FieldLabel badge="O" badgeClass="bg-accent text-primary">
                      Objective · Physical examination
                    </FieldLabel>
                    <Textarea
                      placeholder="Chest clear on auscultation bilaterally. Throat mildly erythematous..."
                      rows={6}
                      value={examinationNotes}
                      disabled={isEncounterClosed}
                      onChange={(e) => setExaminationNotes(e.target.value)}
                      className={textareaCls}
                    />
                  </div>

                  <div className="space-y-2">
                    <FieldLabel
                      badge="A"
                      badgeClass="bg-warning-subtle text-warning"
                    >
                      Assessment · Clinical impression
                    </FieldLabel>
                    <Textarea
                      placeholder="Acute upper respiratory tract infection. Differential: mild bronchitis..."
                      rows={6}
                      value={assessment}
                      disabled={isEncounterClosed}
                      onChange={(e) => setAssessment(e.target.value)}
                      className={textareaCls}
                    />
                  </div>

                  <div className="space-y-2">
                    <FieldLabel
                      badge="P"
                      badgeClass="bg-success-subtle text-success"
                    >
                      Plan & recommendations
                    </FieldLabel>
                    <Textarea
                      placeholder={
                        "1. Prescribe analgesics\n2. Hydration and rest\n3. Review if fever persists beyond 48h"
                      }
                      rows={6}
                      value={plan}
                      disabled={isEncounterClosed}
                      onChange={(e) => setPlan(e.target.value)}
                      className={textareaCls}
                    />
                  </div>

                  <div className="space-y-2 md:max-w-xs">
                    <FieldLabel>
                      <Calendar className="size-3.5 text-info" />
                      Follow-up date
                    </FieldLabel>
                    <Input
                      type="date"
                      value={followUpDate}
                      disabled={isEncounterClosed}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
              )}

              {/* VITALS */}
              {activeTab === "vitals" && (
                <div className="space-y-5">
                  {!isEncounterClosed && (
                    <form
                      onSubmit={handleRecordVitals}
                      className="space-y-4 rounded-lg border border-border bg-card p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                          <Activity className="size-4 text-primary" />
                          Record vitals
                        </span>
                        {calculatedBmi && (
                          <Badge
                            variant="outline"
                            className="border-primary bg-accent font-mono text-xs font-bold text-foreground"
                          >
                            BMI {calculatedBmi} kg/m²
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            Pulse (bpm)
                          </Label>
                          <Input
                            type="number"
                            placeholder="72"
                            value={vitalPulse}
                            onChange={(e) => setVitalPulse(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            BP (sys / dia)
                          </Label>
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              placeholder="120"
                              value={vitalSystolic}
                              onChange={(e) => setVitalSystolic(e.target.value)}
                              className={inputCls}
                            />
                            <span className="text-muted-foreground">/</span>
                            <Input
                              type="number"
                              placeholder="80"
                              value={vitalDiastolic}
                              onChange={(e) =>
                                setVitalDiastolic(e.target.value)
                              }
                              className={inputCls}
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            Temp (°C)
                          </Label>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="36.8"
                            value={vitalTemp}
                            onChange={(e) => setVitalTemp(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            Respiration (/min)
                          </Label>
                          <Input
                            type="number"
                            placeholder="16"
                            value={vitalResp}
                            onChange={(e) => setVitalResp(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            SpO2 (%)
                          </Label>
                          <Input
                            type="number"
                            placeholder="98"
                            value={vitalSpo2}
                            onChange={(e) => setVitalSpo2(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            Weight (kg)
                          </Label>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="70"
                            value={vitalWeight}
                            onChange={(e) => setVitalWeight(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            Height (cm)
                          </Label>
                          <Input
                            type="number"
                            placeholder="175"
                            value={vitalHeight}
                            onChange={(e) => setVitalHeight(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div className="flex items-end">
                          <Button
                            type="submit"
                            disabled={recordVitalsMutation.isPending}
                            className="h-10 w-full gap-1.5 rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-accent"
                          >
                            <Plus className="size-4" />
                            {recordVitalsMutation.isPending
                              ? "Adding..."
                              : "Add vitals"}
                          </Button>
                        </div>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Recorded vitals ({vitalSignsList.length})
                    </p>
                    {vitalSignsList.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                        No vital signs recorded for this consultation yet.
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-lg border border-border bg-card">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                            <tr>
                              <th className="px-3 py-2.5">Time</th>
                              <th className="px-3 py-2.5">Pulse</th>
                              <th className="px-3 py-2.5">BP</th>
                              <th className="px-3 py-2.5">Temp</th>
                              <th className="px-3 py-2.5">SpO2</th>
                              <th className="px-3 py-2.5">Resp</th>
                              <th className="px-3 py-2.5">BMI</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/50 font-mono">
                            {vitalSignsList.map((v, i) => (
                              <tr key={v.id || i} className="hover:bg-muted/20">
                                <td className="px-3 py-2.5 text-foreground">
                                  {v.recordedAt
                                    ? new Date(v.recordedAt).toLocaleTimeString(
                                        [],
                                        { hour: "2-digit", minute: "2-digit" },
                                      )
                                    : "Now"}
                                </td>
                                <td className="px-3 py-2.5">
                                  {(v.pulse ?? v.heartRate)
                                    ? `${v.pulse ?? v.heartRate} bpm`
                                    : "—"}
                                </td>
                                <td className="px-3 py-2.5">
                                  {(v.systolic ?? v.systolicBp)
                                    ? `${v.systolic ?? v.systolicBp}/${v.diastolic ?? v.diastolicBp} mmHg`
                                    : "—"}
                                </td>
                                <td className="px-3 py-2.5">
                                  {v.temperature ? `${v.temperature} °C` : "—"}
                                </td>
                                <td className="px-3 py-2.5">
                                  {(v.spo2 ?? v.oxygenSaturation)
                                    ? `${v.spo2 ?? v.oxygenSaturation}%`
                                    : "—"}
                                </td>
                                <td className="px-3 py-2.5">
                                  {(v.respiration ?? v.respiratoryRate)
                                    ? `${v.respiration ?? v.respiratoryRate}/min`
                                    : "—"}
                                </td>
                                <td className="px-3 py-2.5 font-bold text-foreground">
                                  {v.bmi ? `${v.bmi}` : "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* DIAGNOSES */}
              {activeTab === "diagnoses" && (
                <div className="space-y-5">
                  {!isEncounterClosed && (
                    <form
                      onSubmit={handleRecordDiagnosis}
                      className="space-y-4 rounded-lg border border-border bg-card p-4"
                    >
                      <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                        <Stethoscope className="size-4 text-info" />
                        Add clinical diagnosis
                      </span>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label className="text-xs text-muted-foreground">
                            Diagnosis *
                          </Label>
                          <Input
                            required
                            placeholder="e.g. Acute upper respiratory tract infection"
                            value={diagName}
                            onChange={(e) => setDiagName(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            ICD code (optional)
                          </Label>
                          <Input
                            placeholder="e.g. J06.9"
                            value={diagCode}
                            onChange={(e) => setDiagCode(e.target.value)}
                            className={cn(inputCls, "font-mono uppercase")}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            Classification
                          </Label>
                          <Select
                            value={diagType}
                            onValueChange={(val) =>
                              setDiagType(val as "PROVISIONAL" | "FINAL")
                            }
                          >
                            <SelectTrigger className={inputCls}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PROVISIONAL">
                                Provisional
                              </SelectItem>
                              <SelectItem value="FINAL">Final</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label className="text-xs text-muted-foreground">
                            Notes / severity
                          </Label>
                          <Input
                            placeholder="Mild symptoms, secondary to seasonal exposure..."
                            value={diagNotes}
                            onChange={(e) => setDiagNotes(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="primaryDiag"
                            checked={diagIsPrimary}
                            onCheckedChange={(c) => setDiagIsPrimary(!!c)}
                          />
                          <Label
                            htmlFor="primaryDiag"
                            className="cursor-pointer text-sm font-medium"
                          >
                            Primary diagnosis
                          </Label>
                        </div>
                        <Button
                          type="submit"
                          disabled={recordDiagnosisMutation.isPending}
                          className="h-10 gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-accent"
                        >
                          <Plus className="size-4" />
                          {recordDiagnosisMutation.isPending
                            ? "Adding..."
                            : "Add diagnosis"}
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Recorded diagnoses ({diagnosesList.length})
                    </p>
                    {diagnosesList.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                        No diagnoses attached to this encounter yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {diagnosesList.map((d, i) => (
                          <div
                            key={d.id || i}
                            className="rounded-lg border border-border bg-card p-3.5"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h5 className="text-sm font-bold text-foreground">
                                {d.name || d.diagnosisName}
                              </h5>
                              {d.isPrimary && (
                                <Badge className="rounded border-info bg-info-subtle px-1.5 py-0 text-xs text-foreground">
                                  Primary
                                </Badge>
                              )}
                              <Badge
                                variant="outline"
                                className="rounded px-1.5 py-0 text-xs"
                              >
                                {d.type || "PROVISIONAL"}
                              </Badge>
                            </div>
                            {(d.code || d.diagnosisCode) && (
                              <p className="mt-1 font-mono text-xs text-muted-foreground">
                                ICD: {d.code || d.diagnosisCode}
                              </p>
                            )}
                            {d.notes && (
                              <p className="mt-2 rounded-md bg-muted p-2 text-xs text-muted-foreground">
                                {d.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </main>

          {/* ───────── Sidebar: live summary + orders ───────── */}
          <aside className="shrink-0 space-y-5 overflow-y-auto border-t border-border bg-muted p-5 lg:w-72 lg:border-l lg:border-t-0">
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
                <ClipboardList className="size-4 text-primary" />
                Consultation summary
              </h4>
              <SummaryRow
                label="Chief complaint"
                value={chiefComplaint || "None documented"}
              />
              <SummaryRow
                label="Assessment"
                value={assessment || "None documented"}
              />
              <SummaryRow label="Plan" value={plan || "None documented"} />
              {followUpDate && (
                <SummaryRow label="Follow-up" value={followUpDate} />
              )}
              <SummaryRow
                label="Diagnoses"
                value={
                  diagnosesList.length > 0
                    ? diagnosesList
                        .map((d) => d.name || d.diagnosisName)
                        .join(", ")
                    : "None documented"
                }
              />
              <SummaryRow
                label="Vitals"
                value={
                  vitalSignsList.length > 0
                    ? `${vitalSignsList.length} reading(s)`
                    : "None recorded"
                }
              />
            </div>

            {!isEncounterClosed && (
              <div className="space-y-2 border-t border-border pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Orders
                </h4>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsPrescriptionOpen(true)}
                  className="h-10 w-full justify-start gap-2 rounded-lg bg-background text-sm font-semibold text-foreground"
                >
                  <Pill className="size-4 text-info" />
                  Add medication (Rx)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDiagnosticOpen(true)}
                  className="h-10 w-full justify-start gap-2 rounded-lg bg-background text-sm font-semibold text-foreground"
                >
                  <Microscope className="size-4 text-warning" />
                  Order lab / X-ray
                </Button>
              </div>
            )}
          </aside>
        </div>

        {/* ───────── Footer ───────── */}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-5 py-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="h-10 rounded-lg text-sm font-medium"
          >
            {isEncounterClosed ? "Close" : "Minimize · keep in session"}
          </Button>

          {!isEncounterClosed && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                onClick={handleSaveNotes}
                disabled={updateNotesMutation.isPending}
                className="h-10 gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-accent"
              >
                <Save className="size-4" />
                {updateNotesMutation.isPending ? "Saving..." : "Save notes"}
              </Button>
              <Button
                onClick={() => setShowEndConfirm(true)}
                className="h-10 gap-1.5 rounded-lg bg-destructive px-4 text-sm font-semibold text-white hover:bg-destructive/90"
              >
                <CheckCircle2 className="size-4" />
                End session
              </Button>
            </div>
          )}
        </footer>

        {/* End confirmation */}
        {showEndConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-background p-4">
            <div className="w-full max-w-md space-y-4 rounded-lg border border-border bg-card p-5 shadow-lg animate-in fade-in zoom-in-95">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive-subtle text-destructive">
                  <CheckCircle2 className="size-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-foreground">
                    End consultation session?
                  </h4>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    This marks the appointment as completed, records the
                    checkout time and closes the encounter.
                  </p>
                </div>
              </div>

              <dl className="space-y-1.5 rounded-lg bg-muted/50 p-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Patient</dt>
                  <dd className="font-semibold text-foreground">
                    {patientName}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Duration</dt>
                  <dd className="font-mono font-semibold text-foreground">
                    {formattedDuration}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Diagnoses</dt>
                  <dd className="font-semibold text-foreground">
                    {diagnosesList.length}
                  </dd>
                </div>
              </dl>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  disabled={closeEncounterMutation.isPending}
                  onClick={() => setShowEndConfirm(false)}
                  className="h-10 rounded-lg text-sm"
                >
                  Cancel
                </Button>
                <Button
                  disabled={closeEncounterMutation.isPending}
                  onClick={handleEndSession}
                  className="h-10 gap-1.5 rounded-lg bg-destructive text-sm font-semibold text-white hover:bg-destructive/90"
                >
                  {closeEncounterMutation.isPending
                    ? "Ending session..."
                    : "Confirm & complete"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>

      <PrescriptionModal
        isOpen={isPrescriptionOpen}
        onClose={() => setIsPrescriptionOpen(false)}
        encounterId={activeEncounterId}
        patientName={patientName}
        patientMrn={patient?.medicalRecordNo}
      />

      <DiagnosticOrderModal
        isOpen={isDiagnosticOpen}
        onClose={() => setIsDiagnosticOpen(false)}
        encounterId={activeEncounterId}
        patientName={patientName}
        patientMrn={patient?.medicalRecordNo}
      />
    </Dialog>
  );
}
