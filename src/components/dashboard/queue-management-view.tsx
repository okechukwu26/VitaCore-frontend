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
  Building2,
  AlertTriangle,
  RotateCcw,
  Loader2,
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
import {
  useDepartmentsQuery,
  useGetDepartmentByLocationId,
} from "@/hooks/query/department";
import { useGetAllLocations } from "@/hooks/query/location";
import {
  useWalkInQueueMutation,
  useUpdateAppointmentStatusActionMutation,
} from "@/hooks/mutation/appointments";
import { getApiErrorMessage } from "@/lib/api/client";
import type { Appointment } from "@/lib/api/appointments";
import type { Department } from "@/interface/department";

export function QueueManagementView() {
  const [selectedLocationId, setSelectedLocationId] = useState<string>("ALL");
  const [selectedDeptId, setSelectedDeptId] = useState<string>("ALL");
  const [isWalkInOpen, setIsWalkInOpen] = useState(false);

  const [walkInForm, setWalkInForm] = useState({
    locationId: "",
    patientId: "",
    departmentId: "",
    reason: "",
  });

  const { data: locations = [], isLoading: loadingLocations } =
    useGetAllLocations();
  const { data: allDepartments = [] } =
    useGetDepartmentByLocationId(selectedLocationId);

  const { data: locationSpecificDepts = [] } = useGetDepartmentByLocationId(
    walkInForm.locationId,
    { enabled: Boolean(walkInForm.locationId) },
  );

  const availableWalkInDepts = walkInForm.locationId
    ? locationSpecificDepts
    : allDepartments;

  const queryParams: { locationId?: string; departmentId?: string } = {};
  if (selectedLocationId !== "ALL") queryParams.locationId = selectedLocationId;
  if (selectedDeptId !== "ALL") queryParams.departmentId = selectedDeptId;

  const {
    data: queue = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQueueQuery(
    Object.keys(queryParams).length > 0 ? queryParams : undefined,
  );

  const { data: patients = [], isLoading: loadingPatients } =
    usePatientsQuery();

  const walkInMutation = useWalkInQueueMutation();
  const updateStatusAction = useUpdateAppointmentStatusActionMutation();

  const waitingPatients = queue.filter(
    (q) => q.status === "CONFIRMED" || q.status === "PENDING",
  );
  const triagePatients = queue.filter((q) => q.status === "CHECKED_IN");
  const withDoctorPatients = queue.filter((q) => q.status === "IN_PROGRESS");

  function handleOpenWalkIn() {
    const defaultLocation =
      selectedLocationId !== "ALL"
        ? selectedLocationId
        : locations.length > 0
          ? locations[0].id
          : "";

    setWalkInForm({
      locationId: defaultLocation,
      patientId: "",
      departmentId: "",
      reason: "",
    });
    setIsWalkInOpen(true);
  }

  function handleWalkIn(e: React.FormEvent) {
    e.preventDefault();
    if (!walkInForm.locationId) {
      toast.error("Please select a facility location");
      return;
    }
    if (!walkInForm.patientId) {
      toast.error("Please select an arriving patient");
      return;
    }

    walkInMutation.mutate(
      {
        patientId: walkInForm.patientId,
        locationId: walkInForm.locationId,
        departmentId: walkInForm.departmentId || undefined,
        reason: walkInForm.reason.trim() || "Walk-In Consultation",
      },
      {
        onSuccess: () => {
          setIsWalkInOpen(false);
          setWalkInForm({
            locationId: "",
            patientId: "",
            departmentId: "",
            reason: "",
          });
        },
      },
    );
  }

  function advanceQueue(apt: Appointment, nextStatus: string) {
    updateStatusAction.mutate({ id: apt.id, status: nextStatus });
  }

  function callPatientAudio(apt: Appointment) {
    const name =
      `${apt.patient?.firstName ?? ""} ${apt.patient?.lastName ?? ""}`.trim() ||
      "Patient";
    const queueTag = apt.queueNumber ? ` Ticket #${apt.queueNumber}` : "";
    toast.info(`Calling patient: ${name}${queueTag}`, {
      description: `Please proceed to ${apt.department?.name || apt.location?.name || "Consultation Room"}`,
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
            Track real-time patient flow across Reception, Nurse Triage, and
            Doctor Consulting rooms.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-1.5 text-xs h-9"
          >
            <RotateCcw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Button
            onClick={handleOpenWalkIn}
            className="gap-2 bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20 text-xs h-9"
          >
            <Ticket className="size-4" />
            Generate Walk-in Ticket
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="glass-card border-border/60 bg-card/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Location Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Building2 className="size-3.5 text-sky-500" />
                Facility:
              </span>
              <Select
                value={selectedLocationId}
                onValueChange={setSelectedLocationId}
              >
                <SelectTrigger className="w-[180px] h-8 text-xs bg-background/60">
                  <SelectValue placeholder="All Facilities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Facilities</SelectItem>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Filter className="size-3.5 text-teal-500" />
                Department:
              </span>
              <Select value={selectedDeptId} onValueChange={setSelectedDeptId}>
                <SelectTrigger className="w-[180px] h-8 text-xs bg-background/60">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Departments</SelectItem>
                  {allDepartments.map((d: Department) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
            <span>Active in queue:</span>
            <Badge
              variant="outline"
              className="font-mono bg-primary/10 text-primary border-primary/30"
            >
              {queue.length} Patients
            </Badge>
          </div>
        </div>
      </Card>

      {/* Error Banner */}
      {isError && (
        <Card className="border-destructive/40 bg-destructive/10 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="size-5 text-destructive shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-sm text-destructive">
                Failed to load patient queue
              </p>
              <p className="text-xs text-muted-foreground">
                {getApiErrorMessage(
                  error,
                  "Unable to communicate with the queue management server. Please check your connection or try again.",
                )}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="ml-auto text-xs h-8 border-destructive/30 hover:bg-destructive/20"
            >
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* KPI Overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="glass-card border-border/60 bg-sky-500/5 border-l-4 border-l-sky-500">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                1. Waiting / Reception
              </p>
              <p className="text-3xl font-extrabold text-foreground mt-1">
                {waitingPatients.length}
              </p>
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
              <p className="text-3xl font-extrabold text-foreground mt-1">
                {triagePatients.length}
              </p>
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
              <p className="text-3xl font-extrabold text-foreground mt-1">
                {withDoctorPatients.length}
              </p>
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
              <Badge
                variant="outline"
                className="bg-sky-500/10 text-sky-600 font-mono"
              >
                {waitingPatients.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-3 min-h-[300px]">
            {isLoading ? (
              <div className="py-12 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
                <Loader2 className="size-5 animate-spin text-primary" />
                <span>Loading queue...</span>
              </div>
            ) : waitingPatients.length === 0 ? (
              <p className="py-12 text-center text-xs text-muted-foreground italic">
                No patients waiting in reception
              </p>
            ) : (
              waitingPatients.map((apt, idx) => {
                const patientName =
                  `${apt.patient?.firstName ?? ""} ${apt.patient?.lastName ?? ""}`.trim() ||
                  "Patient";
                const isPending = apt.status === "PENDING";

                return (
                  <div
                    key={apt.id}
                    className="rounded-xl border border-border/60 bg-card/80 p-3 shadow-xs space-y-2 hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-primary">
                          {apt.queueNumber
                            ? `Ticket #${apt.queueNumber}`
                            : `Slot #${idx + 1}`}
                        </span>
                        <p className="font-semibold text-xs text-foreground">
                          {patientName}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-mono">
                          MRN: {apt.patient?.medicalRecordNo || "N/A"}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[9px] border-sky-500/30 text-sky-600 bg-sky-500/10"
                      >
                        {apt.department?.name ||
                          apt.location?.name ||
                          "General"}
                      </Badge>
                    </div>

                    <p className="text-[11px] text-muted-foreground truncate">
                      {apt.reason || "Outpatient Consult"}
                    </p>

                    <div className="flex items-center gap-1.5 pt-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-[10px] gap-1 text-sky-600 hover:text-sky-700 hover:bg-sky-500/10"
                        onClick={() => callPatientAudio(apt)}
                      >
                        <Volume2 className="size-3" />
                        Call
                      </Button>
                      <Button
                        size="sm"
                        className="h-6 px-2 text-[10px] ml-auto gap-1 bg-amber-600 hover:bg-amber-700 text-white"
                        disabled={updateStatusAction.isPending}
                        onClick={() => advanceQueue(apt, "CHECKED_IN")}
                      >
                        Send to Triage
                        <ArrowRight className="size-3" />
                      </Button>
                    </div>
                  </div>
                );
              })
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
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-600 font-mono"
              >
                {triagePatients.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-3 min-h-[300px]">
            {isLoading ? (
              <div className="py-12 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
                <Loader2 className="size-5 animate-spin text-amber-500" />
                <span>Loading triage queue...</span>
              </div>
            ) : triagePatients.length === 0 ? (
              <p className="py-12 text-center text-xs text-muted-foreground italic">
                No patients in triage
              </p>
            ) : (
              triagePatients.map((apt) => {
                const patientName =
                  `${apt.patient?.firstName ?? ""} ${apt.patient?.lastName ?? ""}`.trim() ||
                  "Patient";

                return (
                  <div
                    key={apt.id}
                    className="rounded-xl border border-border/60 bg-card/80 p-3 shadow-xs space-y-2 hover:border-amber-500/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        {apt.queueNumber && (
                          <span className="text-[10px] font-mono font-bold text-amber-600 block">
                            Ticket #{apt.queueNumber}
                          </span>
                        )}
                        <p className="font-semibold text-xs text-foreground">
                          {patientName}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-mono">
                          MRN: {apt.patient?.medicalRecordNo || "N/A"}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[9px] bg-amber-500/10 text-amber-600 border-amber-500/30"
                      >
                        In Triage
                      </Badge>
                    </div>

                    <p className="text-[11px] text-muted-foreground truncate">
                      {apt.reason || "Vitals Assessment"}
                    </p>

                    <div className="flex items-center gap-1.5 pt-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-[10px] gap-1 text-amber-600 hover:text-amber-700 hover:bg-amber-500/10"
                        onClick={() => callPatientAudio(apt)}
                      >
                        <Volume2 className="size-3" />
                        Call
                      </Button>
                      <Button
                        size="sm"
                        className="h-6 px-2 text-[10px] ml-auto gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                        disabled={updateStatusAction.isPending}
                        onClick={() => advanceQueue(apt, "IN_PROGRESS")}
                      >
                        Send to Doctor
                        <ArrowRight className="size-3" />
                      </Button>
                    </div>
                  </div>
                );
              })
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
              <Badge
                variant="outline"
                className="bg-emerald-500/10 text-emerald-600 font-mono"
              >
                {withDoctorPatients.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-3 min-h-[300px]">
            {isLoading ? (
              <div className="py-12 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
                <Loader2 className="size-5 animate-spin text-emerald-500" />
                <span>Loading consulting rooms...</span>
              </div>
            ) : withDoctorPatients.length === 0 ? (
              <p className="py-12 text-center text-xs text-muted-foreground italic">
                No active consultations
              </p>
            ) : (
              withDoctorPatients.map((apt) => {
                const patientName =
                  `${apt.patient?.firstName ?? ""} ${apt.patient?.lastName ?? ""}`.trim() ||
                  "Patient";

                return (
                  <div
                    key={apt.id}
                    className="rounded-xl border border-border/60 bg-card/80 p-3 shadow-xs space-y-2 hover:border-emerald-500/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        {apt.queueNumber && (
                          <span className="text-[10px] font-mono font-bold text-emerald-600 block">
                            Ticket #{apt.queueNumber}
                          </span>
                        )}
                        <p className="font-semibold text-xs text-foreground">
                          {patientName}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-mono">
                          MRN: {apt.patient?.medicalRecordNo || "N/A"}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[9px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                      >
                        Consulting
                      </Badge>
                    </div>

                    <p className="text-[11px] text-muted-foreground truncate">
                      {apt.reason || "Clinical Consultation"}
                    </p>

                    <div className="flex items-center gap-1.5 pt-1">
                      <Button
                        size="sm"
                        className="h-6 px-2 text-[10px] w-full gap-1 bg-primary hover:bg-primary/90 text-white"
                        disabled={updateStatusAction.isPending}
                        onClick={() => advanceQueue(apt, "COMPLETED")}
                      >
                        <CheckCircle2 className="size-3" />
                        Complete Consult
                      </Button>
                    </div>
                  </div>
                );
              })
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
              {/* Facility Location selection (REQUIRED - real tenant location) */}
              <div className="space-y-1.5">
                <Label>Facility Location *</Label>
                <Select
                  value={walkInForm.locationId}
                  onValueChange={(val) =>
                    setWalkInForm({
                      ...walkInForm,
                      locationId: val,
                      departmentId: "",
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select facility location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        {loc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Patient Selection */}
              <div className="space-y-1.5">
                <Label>Patient *</Label>
                <Select
                  value={walkInForm.patientId}
                  onValueChange={(val) =>
                    setWalkInForm({ ...walkInForm, patientId: val })
                  }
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

              {/* Department */}
              <div className="space-y-1.5">
                <Label>Department</Label>
                <Select
                  value={walkInForm.departmentId}
                  onValueChange={(val) =>
                    setWalkInForm({ ...walkInForm, departmentId: val })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select clinic / specialty (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableWalkInDepts.map((d: Department) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Chief Reason */}
              <div className="space-y-1.5">
                <Label>Chief Reason</Label>
                <Input
                  placeholder="e.g. Fever, routine check, emergency triage"
                  value={walkInForm.reason}
                  onChange={(e) =>
                    setWalkInForm({ ...walkInForm, reason: e.target.value })
                  }
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsWalkInOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={walkInMutation.isPending}>
                {walkInMutation.isPending && (
                  <Loader2 className="size-4 mr-2 animate-spin" />
                )}
                Generate Ticket
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
