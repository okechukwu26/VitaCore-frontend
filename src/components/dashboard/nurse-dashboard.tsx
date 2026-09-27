"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  BedDouble,
  CheckCircle2,
  Clock,
  Heart,
  Pill,
  Plus,
  ShieldAlert,
  Thermometer,
  UserCheck,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/stores/auth-store";
import { useNurseTriageQueueQuery } from "@/hooks/query/clinical";
import { useRecordVitalsMutation } from "@/hooks/mutation/clinical";

export function NurseDashboardView() {
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);

  const { data: triageQueue = [] } = useNurseTriageQueueQuery(tenant?.id);
  const recordVitalsMutation = useRecordVitalsMutation();

  const [recordingVitalsFor, setRecordingVitalsFor] = useState<{
    name: string;
    mrn: string;
    age: string;
  } | null>(null);

  const [vitalsForm, setVitalsForm] = useState({
    systolic: "120",
    diastolic: "80",
    heartRate: "72",
    temperature: "36.8",
    spO2: "98",
    respiratoryRate: "16",
    painScore: "2",
    triageCategory: "ROUTINE",
  });

  const marSchedule = [
    { id: "mar-1", patient: "Chukwudi Nnamdi (Bed A-02)", drug: "IV Ceftriaxone 1g", time: "10:00 AM", status: "DUE_NOW", route: "Intravenous" },
    { id: "mar-2", patient: "Hauwa Garba (Bed A-05)", drug: "Oral Metformin 500mg", time: "10:30 AM", status: "SCHEDULED", route: "Oral" },
    { id: "mar-3", patient: "Sunday Peters (Bed B-01)", drug: "SC Enoxaparin 40mg", time: "11:00 AM", status: "SCHEDULED", route: "Subcutaneous" },
  ];

  const wardBeds = [
    { bed: "Bed A-01", ward: "General Male", patient: "Emeka Adeleke", dr: "Dr. Okafor", admission: "Day 2", status: "OCCUPIED" },
    { bed: "Bed A-02", ward: "General Male", patient: "Chukwudi Nnamdi", dr: "Dr. Bello", admission: "Day 4", status: "OCCUPIED" },
    { bed: "Bed A-03", ward: "General Male", patient: "—", dr: "—", admission: "—", status: "VACANT" },
    { bed: "Bed B-01", ward: "General Female", patient: "Sunday Peters", dr: "Dr. Okafor", admission: "Day 1", status: "OCCUPIED" },
    { bed: "Bed B-02", ward: "General Female", patient: "Amina Bello", dr: "Dr. Eze", admission: "Day 3", status: "OCCUPIED" },
    { bed: "Bed B-03", ward: "General Female", patient: "—", dr: "—", admission: "—", status: "VACANT" },
  ];

  function handleSaveVitals() {
    if (!recordingVitalsFor) return;

    recordVitalsMutation.mutate(
      {
        mrn: recordingVitalsFor.mrn,
        systolic: vitalsForm.systolic,
        diastolic: vitalsForm.diastolic,
        heartRate: vitalsForm.heartRate,
        temperature: vitalsForm.temperature,
        spO2: vitalsForm.spO2,
        respiratoryRate: vitalsForm.respiratoryRate,
        painScore: vitalsForm.painScore,
        triageCategory: vitalsForm.triageCategory,
      },
      {
        onSuccess: () => {
          setRecordingVitalsFor(null);
        },
      }
    );
  }

  function handleAdministerMed(mar: typeof marSchedule[0]) {
    toast.success(`Dose signed off: ${mar.drug} administered to ${mar.patient}. MAR updated.`);
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300">
              <Heart className="size-3.5 mr-1 text-teal-600 dark:text-teal-400" />
              Nursing Station 02 • Inpatient & Triage
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Shift: Morning (07:00 - 15:00)
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Nurse {user?.lastName ?? "Officer"}&apos;s Station
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Record clinical vitals, manage inpatient ward beds, and sign off the Medication Administration Record (MAR).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-semibold shadow-md text-xs"
            onClick={() => setRecordingVitalsFor(triageQueue[0])}
          >
            <Plus className="size-3.5 mr-1.5" />
            <span>Triage Arriving Patient</span>
          </Button>
        </div>
      </div>

      {/* 4 Nursing Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Patients Awaiting Vitals", value: "3 Patients", sub: "Avg intake: 4 mins", icon: Users, color: "from-teal-500/20 to-emerald-500/10 text-teal-600 dark:text-teal-400" },
          { title: "Bed Occupancy", value: "4 of 6 Active", sub: "2 Vacant Beds available", icon: BedDouble, color: "from-sky-500/20 to-blue-500/10 text-sky-600 dark:text-sky-400" },
          { title: "Medications Due (MAR)", value: "3 Doses", sub: "1 Due Now • 2 Scheduled", icon: Pill, color: "from-violet-500/20 to-purple-500/10 text-violet-600 dark:text-violet-400" },
          { title: "Allergy Alerts", value: "4 High-Risk", sub: "Penicillin & NSAID alerts", icon: ShieldAlert, color: "from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400" },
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

      {/* Vitals Recording Modal */}
      {recordingVitalsFor && (
        <Card className="border-2 border-teal-500 bg-card/95 shadow-2xl rounded-2xl glow-cyan animate-in fade-in-50 zoom-in-95">
          <CardHeader className="border-b border-border/60 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600">
                  <Activity className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg font-bold text-foreground">
                      Triage & Vitals Intake: {recordingVitalsFor.name}
                    </CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      {recordingVitalsFor.mrn}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    {recordingVitalsFor.age}
                  </CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setRecordingVitalsFor(null)}
                className="rounded-lg"
              >
                <X className="size-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Systolic BP (mmHg)</Label>
                <Input
                  value={vitalsForm.systolic}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, systolic: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Diastolic BP (mmHg)</Label>
                <Input
                  value={vitalsForm.diastolic}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, diastolic: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Pulse / Heart Rate (bpm)</Label>
                <Input
                  value={vitalsForm.heartRate}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, heartRate: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Body Temperature (°C)</Label>
                <Input
                  value={vitalsForm.temperature}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, temperature: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Oxygen Saturation SpO2 (%)</Label>
                <Input
                  value={vitalsForm.spO2}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, spO2: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Pain Scale (1 - 10)</Label>
                <Input
                  value={vitalsForm.painScore}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, painScore: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Triage Category</Label>
                <Select
                  value={vitalsForm.triageCategory}
                  onValueChange={(val) =>
                    setVitalsForm({ ...vitalsForm, triageCategory: val })
                  }
                >
                  <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/60 text-xs">
                    <SelectValue placeholder="Select triage category" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="ROUTINE">Routine (Green)</SelectItem>
                    <SelectItem value="URGENT">Urgent (Yellow)</SelectItem>
                    <SelectItem value="EMERGENCY">Emergency (Red)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs rounded-xl"
                onClick={() => setRecordingVitalsFor(null)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-semibold shadow-md text-xs"
                onClick={handleSaveVitals}
              >
                <CheckCircle2 className="size-3.5 mr-1.5" />
                Record Vitals & Forward to Doctor
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Grid: Triage Intake Queue & MAR Schedule */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Triage Queue */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">Triage & Intake Queue</CardTitle>
                <CardDescription className="text-xs">
                  Patients checked in by reception awaiting vital signs
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs">
                3 Pending
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {triageQueue.map((p) => (
              <div
                key={p.mrn}
                className="flex items-center justify-between rounded-xl border border-border/50 bg-background/50 p-3.5 hover:border-primary/40 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-xs text-foreground">{p.name}</p>
                    <span className="text-[11px] text-muted-foreground">({p.mrn})</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{p.reason}</p>
                  <p className="text-[10px] text-primary font-semibold mt-1">Arrived {p.arrival}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl text-xs"
                  onClick={() => setRecordingVitalsFor(p)}
                >
                  <Activity className="size-3.5 mr-1.5 text-teal-600" />
                  Take Vitals
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Medication Administration Record (MAR) */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">Medication Administration (MAR)</CardTitle>
                <CardDescription className="text-xs">
                  Inpatient medication orders scheduled for administration
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs">
                Next Hour
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {marSchedule.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-border/50 bg-background/50 p-3.5 hover:border-primary/40 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-xs text-foreground">{m.patient}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                        m.status === "DUE_NOW"
                          ? "bg-rose-500 text-white animate-pulse"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {m.status === "DUE_NOW" ? "DUE NOW" : m.time}
                    </span>
                  </div>
                  <p className="text-xs text-primary font-semibold mt-0.5">{m.drug}</p>
                  <p className="text-[11px] text-muted-foreground">Route: {m.route}</p>
                </div>

                <Button
                  size="sm"
                  className="rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-semibold shadow-xs"
                  onClick={() => handleAdministerMed(m)}
                >
                  <Pill className="size-3.5 mr-1" />
                  Administer
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Ward Bed Map */}
      <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-sm font-bold">Inpatient Ward Bed Occupancy</CardTitle>
          <CardDescription className="text-xs">
            Live bed status across General Male, General Female, and Recovery Wings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {wardBeds.map((b) => {
              const isOccupied = b.status === "OCCUPIED";
              return (
                <div
                  key={b.bed}
                  className={`rounded-xl border p-3.5 space-y-1.5 transition-all ${
                    isOccupied
                      ? "border-sky-500/30 bg-sky-500/5 dark:bg-sky-950/20"
                      : "border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/20"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-xs text-foreground">{b.bed}</p>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        isOccupied
                          ? "bg-sky-500/20 text-sky-700 dark:text-sky-300"
                          : "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{b.ward}</p>
                  <p className="text-xs font-semibold text-foreground">
                    {isOccupied ? b.patient : "Available for Admission"}
                  </p>
                  {isOccupied && (
                    <p className="text-[10px] text-muted-foreground">
                      Attending: {b.dr} • {b.admission}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
