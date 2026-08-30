"use client";

import { useState } from "react";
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
import { useAuthStore } from "@/stores/auth-store";
import { useDoctorQueueQuery } from "@/hooks/query/clinical";
import { useSignEncounterMutation } from "@/hooks/mutation/clinical";

export function DoctorDashboardView() {
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);

  const { data: waitingQueue = [] } = useDoctorQueueQuery(tenant?.id);
  const signEncounterMutation = useSignEncounterMutation();

  const [activeConsultation, setActiveConsultation] = useState<{
    id: string;
    name: string;
    mrn: string;
    age: string;
    gender: string;
    vitals: string;
    complaint: string;
  } | null>(null);

  const [soapNotes, setSoapNotes] = useState({
    subjective: "",
    objective: "",
    assessment: "",
    plan: "",
  });

  const pendingDiagnosticReviews = [
    {
      id: "diag-1",
      patient: "Emeka Adeleke",
      test: "Full Blood Count (FBC)",
      flag: "High WBC (14.8 x 10^9/L)",
      ordered: "1 hour ago",
      status: "Ready for Review",
    },
    {
      id: "diag-2",
      patient: "Ibrahim Musa",
      test: "Fasting Blood Glucose",
      flag: "162 mg/dL",
      ordered: "2 hours ago",
      status: "Ready for Review",
    },
    {
      id: "diag-3",
      patient: "Folake Bakare",
      test: "Chest X-Ray (AP/Lateral)",
      flag: "No acute cardiopulmonary pathology",
      ordered: "Yesterday",
      status: "Report Signed",
    },
  ];

  function handleStartEncounter(patient: (typeof waitingQueue)[0]) {
    setActiveConsultation(patient);
    setSoapNotes({
      subjective: `Patient presents with ${patient.complaint.toLowerCase()}. Symptoms onset acute.`,
      objective: `Physical Examination: Patient alert and oriented. Vitals: ${patient.vitals}. Clear chest, soft non-tender abdomen.`,
      assessment: "Acute symptomatic presentation. Differential diagnoses considered.",
      plan: "1. Prescribe analgesics and symptomatic relief.\n2. Order confirmatory lab panel.\n3. Patient advised to return in 48 hours if symptoms persist.",
    });
  }

  function handleSignEncounter() {
    if (!activeConsultation) return;

    signEncounterMutation.mutate(
      {
        patientId: activeConsultation.id,
        subjective: soapNotes.subjective,
        objective: soapNotes.objective,
        assessment: soapNotes.assessment,
        plan: soapNotes.plan,
      },
      {
        onSuccess: () => {
          setActiveConsultation(null);
        },
      }
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300">
              <Stethoscope className="size-3.5 mr-1" />
              Clinician Workspace • Consulting Room 04
            </Badge>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              Available for Consultations
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Dr. {user?.lastName ?? "Clinician"}&apos;s Medical Desk
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Review your waiting room queue, record structured SOAP notes, and issue verified e-prescriptions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold shadow-md text-xs"
            onClick={() => handleStartEncounter(waitingQueue[0])}
          >
            <Plus className="size-3.5 mr-1.5" />
            <span>Call Next Patient</span>
          </Button>
        </div>
      </div>

      {/* 4 Doctor Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Waiting Room Queue", value: "4 Patients", sub: "1 Emergency • 1 Urgent", icon: Users, color: "from-sky-500/20 to-blue-500/10 text-sky-600 dark:text-sky-400" },
          { title: "Encounters Today", value: "12 Signed", sub: "Avg consultation: 14 mins", icon: FileText, color: "from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400" },
          { title: "e-Prescriptions Dispatched", value: "18 Orders", sub: "All sent to Pharmacy", icon: Pill, color: "from-violet-500/20 to-purple-500/10 text-violet-600 dark:text-violet-400" },
          { title: "Diagnostic Reviews", value: "3 Pending", sub: "2 Lab • 1 Imaging report", icon: Microscope, color: "from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400" },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">{m.title}</CardTitle>
                <div className={`flex size-8 items-center justify-center rounded-lg bg-gradient-to-br ${m.color}`}>
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-extrabold text-foreground">{m.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Active Consultation / SOAP Encounter Modal or Panel */}
      {activeConsultation && (
        <Card className="border-2 border-primary bg-card/95 shadow-2xl rounded-2xl glow-cyan animate-in fade-in-50 zoom-in-95">
          <CardHeader className="border-b border-border/60 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Stethoscope className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg font-bold text-foreground">
                      Clinical Encounter: {activeConsultation.name}
                    </CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      {activeConsultation.mrn}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    {activeConsultation.age} • {activeConsultation.gender} • <span className="font-semibold text-foreground">{activeConsultation.vitals}</span>
                  </CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setActiveConsultation(null)}
                className="rounded-lg"
              >
                <X className="size-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-5 space-y-5">
            {/* SOAP Note Fields */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-sky-700 dark:text-sky-300 uppercase tracking-wider">
                  S - Subjective (History of Presenting Complaint)
                </Label>
                <textarea
                  rows={3}
                  className="w-full rounded-xl border border-input bg-background/60 p-3 text-xs shadow-xs outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                  value={soapNotes.subjective}
                  onChange={(e) => setSoapNotes({ ...soapNotes, subjective: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider">
                  O - Objective (Physical Exam & Diagnostic Findings)
                </Label>
                <textarea
                  rows={3}
                  className="w-full rounded-xl border border-input bg-background/60 p-3 text-xs shadow-xs outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                  value={soapNotes.objective}
                  onChange={(e) => setSoapNotes({ ...soapNotes, objective: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                  A - Assessment (ICD-10 Diagnostic Impression)
                </Label>
                <textarea
                  rows={3}
                  className="w-full rounded-xl border border-input bg-background/60 p-3 text-xs shadow-xs outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                  value={soapNotes.assessment}
                  onChange={(e) => setSoapNotes({ ...soapNotes, assessment: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                  P - Plan (Prescriptions, Lab Orders & Follow-up)
                </Label>
                <textarea
                  rows={3}
                  className="w-full rounded-xl border border-input bg-background/60 p-3 text-xs shadow-xs outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                  value={soapNotes.plan}
                  onChange={(e) => setSoapNotes({ ...soapNotes, plan: e.target.value })}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border/60">
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs rounded-xl"
                  onClick={() => toast.info("Opening e-Prescription Drug Selector...")}
                >
                  <Pill className="size-3.5 mr-1.5" />
                  Add Medication (Rx)
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs rounded-xl"
                  onClick={() => toast.info("Opening Diagnostic Order Requisition...")}
                >
                  <Microscope className="size-3.5 mr-1.5" />
                  Order Lab / X-Ray
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs rounded-xl"
                  onClick={() => setActiveConsultation(null)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold shadow-md text-xs"
                  onClick={handleSignEncounter}
                >
                  <CheckCircle2 className="size-3.5 mr-1.5" />
                  Sign & Finalize Encounter
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Grid: Waiting Room Queue & Diagnostics */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Waiting Room Queue */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">Waiting Room & Triage Queue</CardTitle>
                <CardDescription className="text-xs">
                  Patients triaged by nursing staff awaiting medical consultation
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-semibold">
                4 Patients Waiting
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {waitingQueue.map((patient) => {
              const isEmergency = patient.triage === "EMERGENCY";
              const isUrgent = patient.triage === "URGENT";

              return (
                <div
                  key={patient.id}
                  className={`rounded-2xl border p-4 transition-all ${
                    isEmergency
                      ? "border-rose-500/40 bg-rose-500/10 dark:bg-rose-950/20"
                      : isUrgent
                        ? "border-amber-500/40 bg-amber-500/10 dark:bg-amber-950/20"
                        : "border-border/50 bg-background/50"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm text-foreground">{patient.name}</p>
                        <span className="text-xs text-muted-foreground">({patient.mrn})</span>
                        <span className="text-xs text-muted-foreground">• {patient.age}, {patient.gender}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            isEmergency
                              ? "bg-rose-500 text-white animate-pulse"
                              : isUrgent
                                ? "bg-amber-500 text-white"
                                : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {patient.triage}
                        </span>
                      </div>
                      <p className="text-xs text-foreground/90 font-medium mt-1">
                        Chief Complaint: <span className="text-muted-foreground">{patient.complaint}</span>
                      </p>
                      <p className="text-[11px] text-primary font-semibold mt-0.5">
                        {patient.vitals}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="flex items-center text-xs text-muted-foreground">
                        <Clock className="size-3 mr-1" />
                        {patient.waitingTime}
                      </span>
                      <Button
                        size="sm"
                        className="rounded-xl text-xs font-semibold bg-gradient-to-r from-sky-600 to-teal-600 text-white shadow-xs"
                        onClick={() => handleStartEncounter(patient)}
                      >
                        <span>Start SOAP</span>
                        <ChevronRight className="size-3.5 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Pending Diagnostic Reviews */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Diagnostic Findings</CardTitle>
            <CardDescription className="text-xs">
              Lab & imaging reports ready for clinician review
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingDiagnosticReviews.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-border/50 bg-background/50 p-3.5 space-y-1.5 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-xs text-foreground">{r.patient}</p>
                  <span className="rounded-md bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                    {r.status}
                  </span>
                </div>
                <p className="text-xs text-primary font-medium">{r.test}</p>
                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">{r.flag}</p>
                <div className="flex items-center justify-between pt-1 text-[10px] text-muted-foreground border-t border-border/40">
                  <span>Ordered {r.ordered}</span>
                  <button
                    type="button"
                    onClick={() => toast.info(`Reviewing ${r.test} for ${r.patient}...`)}
                    className="font-bold text-primary hover:underline"
                  >
                    View Report & Sign
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
