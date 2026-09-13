"use client";

import { useState } from "react";
import {
  Ambulance,
  Plus,
  Search,
  Clock,
  UserCheck,
  Stethoscope,
  Activity,
  CheckCircle2,
  Volume2,
  ArrowRight,
  Filter,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQueueQuery } from "@/hooks/query/appointments";
import { usePatientsQuery } from "@/hooks/query/patient";
import { useDepartmentsQuery } from "@/hooks/query/department";
import {
  useWalkInQueueMutation,
  useUpdateAppointmentStatusMutation,
} from "@/hooks/mutation/appointments";
import type { Appointment } from "@/lib/api/appointments";
import type { Department } from "@/interface/department";

export function QueueManagementView() {
  const [selectedDeptId, setSelectedDeptId] = useState<string>("ALL");
  const [isWalkInOpen, setIsWalkInOpen] = useState(false);
  const [selectedQueueItem, setSelectedQueueItem] = useState<Appointment | null>(null);

  const [walkInForm, setWalkInForm] = useState({
    patientId: "",
    departmentId: "",
    reason: "",
  });

  const { data: queue = [], isLoading } = useQueueQuery(
    selectedDeptId !== "ALL" ? { departmentId: selectedDeptId } : undefined
  );
  const { data: patients = [] } = usePatientsQuery();
  const { data: departments = [] } = useDepartmentsQuery();

  const walkInMutation = useWalkInQueueMutation();
  const updateStatusMutation = useUpdateAppointmentStatusMutation(selectedQueueItem?.id ?? "");

  const waitingPatients = queue.filter((q) => q.status === "CONFIRMED" || q.status === "PENDING");
  const triagePatients = queue.filter((q) => q.status === "CHECKED_IN");
  const withDoctorPatients = queue.filter((q) => q.status === "IN_PROGRESS");

  function handleWalkIn(e: React.FormEvent) {
    e.preventDefault();
    if (!walkInForm.patientId) {
      toast.error("Please select a patient");
      return;
    }

    walkInMutation.mutate(
      {
        patientId: walkInForm.patientId,
        locationId: "loc-main",
        departmentId: walkInForm.departmentId || undefined,
        reason: walkInForm.reason || "Walk-In Patient",
      },
      {
        onSuccess: () => {
          setIsWalkInOpen(false);
          setWalkInForm({ patientId: "", departmentId: "", reason: "" });
        },
      }
    );
  }

  function advanceQueue(apt: Appointment, nextStatus: string) {
    setSelectedQueueItem(apt);
    updateStatusMutation.mutate(nextStatus);
  }

  function callPatientAudio(apt: Appointment) {
    const name = `${apt.patient?.firstName ?? ""} ${apt.patient?.lastName ?? ""}`;
    toast.info(`Calling patient: ${name}`, {
      description: `Please proceed to ${apt.department?.name || "Consulting Room 1"}`,
      icon: <Volume2 className="size-4 text-primary animate-pulse" />,
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Ambulance className="size-6 text-primary" />
            Live Queue Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Track real-time patient flow across Front Desk, Nurse Triage, and Doctor Consulting rooms.
          </p>
        </div>

        <Button
          onClick={() => setIsWalkInOpen(true)}
          className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20"
        >
          <Ticket className="size-4" />
          Generate Walk-in Ticket
        </Button>
      </div>

      {/* KPI Overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-card border-border/60 bg-sky-500/5 border-l-4 border-l-sky-500">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                1. Waiting / Reception
              </p>
              <p className="text-3xl font-extrabold text-foreground mt-1">{waitingPatients.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
              <Clock className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-amber-500/5 border-l-4 border-l-amber-500">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                2. Nurse Triage & Vitals
              </p>
              <p className="text-3xl font-extrabold text-foreground mt-1">{triagePatients.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Activity className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/60 bg-emerald-500/5 border-l-4 border-l-emerald-500">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                3. With Doctor (Consulting)
              </p>
              <p className="text-3xl font-extrabold text-foreground mt-1">{withDoctorPatients.length}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <Stethoscope className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3-Column Live Queue Board */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Column 1: Waiting */}
        <Card className="glass-card border-border/60 bg-card/60">
          <CardHeader className="pb-3 border-b border-border/40">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Clock className="size-4 text-sky-600" />
                Waiting Area
              </CardTitle>
              <Badge variant="outline" className="bg-sky-500/10 text-sky-600 font-mono">
                {waitingPatients.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-3 min-h-[300px]">
            {waitingPatients.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground italic">No patients in waiting area</p>
            ) : (
              waitingPatients.map((apt, idx) => (
                <div
                  key={apt.id}
                  className="rounded-xl border border-border/60 bg-card/80 p-3 shadow-xs space-y-2 hover:border-primary/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-primary">#{idx + 1}</span>
                      <p className="font-semibold text-xs text-foreground">
                        {apt.patient?.firstName} {apt.patient?.lastName}
                      </p>
                      <p className="text-[10px] text-muted-foreground font-mono">{apt.patient?.medicalRecordNo}</p>
                    </div>
                    <Badge variant="outline" className="text-[9px]">
                      {apt.department?.name || "General"}
                    </Badge>
                  </div>

                  <p className="text-[11px] text-muted-foreground truncate">{apt.reason || "Outpatient Consult"}</p>

                  <div className="flex items-center gap-1.5 pt-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-[10px] gap-1 text-sky-600"
                      onClick={() => callPatientAudio(apt)}
                    >
                      <Volume2 className="size-3" />
                      Call
                    </Button>
                    <Button
                      size="sm"
                      className="h-6 px-2 text-[10px] ml-auto gap-1 bg-amber-600 hover:bg-amber-700 text-white"
                      onClick={() => advanceQueue(apt, "CHECKED_IN")}
                    >
                      Send to Triage
                      <ArrowRight className="size-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Column 2: In Triage */}
        <Card className="glass-card border-border/60 bg-card/60">
          <CardHeader className="pb-3 border-b border-border/40">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Activity className="size-4 text-amber-600" />
                Nurse Triage & Vitals
              </CardTitle>
              <Badge variant="outline" className="bg-amber-500/10 text-amber-600 font-mono">
                {triagePatients.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-3 min-h-[300px]">
            {triagePatients.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground italic">No patients in triage</p>
            ) : (
              triagePatients.map((apt, idx) => (
                <div
                  key={apt.id}
                  className="rounded-xl border border-border/60 bg-card/80 p-3 shadow-xs space-y-2 hover:border-amber-500/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-xs text-foreground">
                        {apt.patient?.firstName} {apt.patient?.lastName}
                      </p>
                      <p className="text-[10px] text-muted-foreground font-mono">{apt.patient?.medicalRecordNo}</p>
                    </div>
                    <Badge variant="outline" className="text-[9px] bg-amber-500/10 text-amber-600 border-amber-500/30">
                      In Triage
                    </Badge>
                  </div>

                  <p className="text-[11px] text-muted-foreground truncate">{apt.reason || "Vitals Assessment"}</p>

                  <div className="flex items-center gap-1.5 pt-1">
                    <Button
                      size="sm"
                      className="h-6 px-2 text-[10px] w-full gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => advanceQueue(apt, "IN_PROGRESS")}
                    >
                      Send to Doctor
                      <ArrowRight className="size-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Column 3: With Doctor */}
        <Card className="glass-card border-border/60 bg-card/60">
          <CardHeader className="pb-3 border-b border-border/40">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Stethoscope className="size-4 text-emerald-600" />
                With Doctor
              </CardTitle>
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 font-mono">
                {withDoctorPatients.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-3 min-h-[300px]">
            {withDoctorPatients.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground italic">No active consultations</p>
            ) : (
              withDoctorPatients.map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-xl border border-border/60 bg-card/80 p-3 shadow-xs space-y-2 hover:border-emerald-500/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-xs text-foreground">
                        {apt.patient?.firstName} {apt.patient?.lastName}
                      </p>
                      <p className="text-[10px] text-muted-foreground font-mono">{apt.patient?.medicalRecordNo}</p>
                    </div>
                    <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                      Consulting
                    </Badge>
                  </div>

                  <p className="text-[11px] text-muted-foreground truncate">{apt.reason || "Clinical Consultation"}</p>

                  <div className="flex items-center gap-1.5 pt-1">
                    <Button
                      size="sm"
                      className="h-6 px-2 text-[10px] w-full gap-1 bg-primary hover:bg-primary/90 text-white"
                      onClick={() => advanceQueue(apt, "COMPLETED")}
                    >
                      <CheckCircle2 className="size-3" />
                      Complete Consult
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Walk-in Modal */}
      <Dialog open={isWalkInOpen} onOpenChange={setIsWalkInOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleWalkIn}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Ticket className="size-5 text-primary" />
                Generate Walk-in Queue Ticket
              </DialogTitle>
              <DialogDescription>
                Assign an immediate queue number for an arriving patient.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-1.5">
                <Label>Patient *</Label>
                <Select
                  value={walkInForm.patientId}
                  onValueChange={(val) => setWalkInForm({ ...walkInForm, patientId: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select arriving patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} ({p.medicalRecordNo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Department</Label>
                <Select
                  value={walkInForm.departmentId}
                  onValueChange={(val) => setWalkInForm({ ...walkInForm, departmentId: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select target clinic" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((d: Department) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Chief Reason</Label>
                <Input
                  placeholder="e.g. Fever, wound dressing, follow-up"
                  value={walkInForm.reason}
                  onChange={(e) => setWalkInForm({ ...walkInForm, reason: e.target.value })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsWalkInOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={walkInMutation.isPending}>
                Generate Ticket
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
