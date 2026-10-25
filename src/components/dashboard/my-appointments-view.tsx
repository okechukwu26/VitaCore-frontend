"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Activity,
  AlertCircle,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Play,
  RotateCcw,
  Search,
  Stethoscope,
  User,
  UserCheck,
  Eye,
  XCircle,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useAuthStore } from "@/stores/auth-store";
import { useGetPaginatedAppointments } from "@/hooks/query/appointments";
import { useStartEncounterMutation } from "@/hooks/mutation/encounters";
import { useUpdateAppointmentStatusActionMutation } from "@/hooks/mutation/appointments";
import { getApiErrorMessage } from "@/lib/api/client";
import { AppPagination } from "./_components/AppPagination";
import { ConsultationSessionModal } from "./_components/appointments/consultation-session-modal";
import { AppointmentDetailsDialog } from "./_components/appointments/appointment-details-dialog";
import { RescheduleAppointmentDialog } from "./_components/appointments/reschedule-appointment-dialog";
import { CancelAppointmentDialog } from "./_components/appointments/cancel-appointment-dialog";
import type { Appointment, AppointmentStatus } from "@/interface/appointment";

const ACTIVE_CONSULTATION_STORAGE_KEY = "vitalcore_active_consultation_session";

// Local calendar date (YYYY-MM-DD). toISOString() gives the UTC date, which
// puts appointments just after local midnight on the wrong day.
function toLocalDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// ⚠ Field names are guesses. Point this at the real patient image field.
function getPatientImage(patient: unknown): string | undefined {
  const p = patient as Record<string, string | null | undefined> | undefined;
  return (
    p?.profileImageUrl ||
    p?.imageUrl ||
    p?.avatarUrl ||
    p?.photoUrl ||
    undefined
  );
}

function PatientAvatar({
  patient,
  className = "size-11",
}: {
  patient: Appointment["patient"];
  className?: string;
}) {
  const initials = `${patient?.firstName?.[0] || ""}${
    patient?.lastName?.[0] || ""
  }`.toUpperCase();
  const name = `${patient?.firstName || ""} ${patient?.lastName || ""}`.trim();

  return (
    <Avatar
      className={`${className} shrink-0 rounded-xl border border-sky-500/30`}
    >
      <AvatarImage
        src={getPatientImage(patient)}
        alt={name || "Patient"}
        className="object-cover"
      />
      <AvatarFallback className="rounded-xl bg-gradient-to-br from-sky-500/20 to-teal-500/20 text-xs font-bold text-foreground">
        {initials || <User className="size-4 text-muted-foreground" />}
      </AvatarFallback>
    </Avatar>
  );
}

export function MyAppointmentsView() {
  const { user, role } = useAuthStore();
  const roleLabel = useAuthStore((s) => s.getDisplayRoleLabel());
  const fullName = `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim();

  // Filter and pagination state
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<"all" | "today">("today");

  // Selected appointment for consultation session with page reload auto-restore
  const [activeConsultationApt, setActiveConsultationApt] =
    useState<Appointment | null>(() => {
      if (typeof window === "undefined") return null;
      try {
        const raw = localStorage.getItem(ACTIVE_CONSULTATION_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (
            parsed?.appointment &&
            parsed.appointment.status !== "COMPLETED"
          ) {
            return parsed.appointment;
          }
        }
      } catch {}
      return null;
    });

  const [isConsultationOpen, setIsConsultationOpen] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      const raw = localStorage.getItem(ACTIVE_CONSULTATION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Boolean(parsed?.appointmentId);
      }
    } catch {}
    return false;
  });

  // Other modal states
  const [detailsApt, setDetailsApt] = useState<Appointment | null>(null);
  const [rescheduleApt, setRescheduleApt] = useState<Appointment | null>(null);
  const [cancelApt, setCancelApt] = useState<Appointment | null>(null);

  // Mutations
  const startEncounterMutation = useStartEncounterMutation();
  const updateStatusMutation = useUpdateAppointmentStatusActionMutation();

  // Query appointments where clinicianId matches logged-in user
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    query,
    updateQuery,
    refetch,
  } = useGetPaginatedAppointments(
    {
      enabled: !!user?.id,
    },
    {
      clinicianId: user?.id,
      limit: 12,
    },
  );

  const appointments = (data?.data?.result ?? []) as Appointment[];
  const total = data?.data?.totalInDb ?? data?.data?.total ?? 0;
  const calculatedTotalPages = Math.ceil(total / (query.limit || 12)) || 1;
  const totalPages = data?.data?.totalPages ?? calculatedTotalPages;

  // Time & Status checks
  const now = new Date();
  const todayDateStr = toLocalDateStr(now);

  // Helper to determine appointment time status
  const getAppointmentTiming = (
    scheduledAtStr: string,
    durationMinutes = 30,
  ) => {
    const scheduled = new Date(scheduledAtStr);
    const isToday = toLocalDateStr(scheduled) === todayDateStr;
    const diffMs = scheduled.getTime() - now.getTime();
    const diffMins = Math.round(diffMs / 60000);

    // Is it happening right now? (e.g. from 15 mins before to scheduled end)
    const isNow =
      isToday && diffMins <= 15 && diffMins >= -(durationMinutes + 60);

    const isPast = diffMins < -(durationMinutes + 60);
    const isFuture = diffMins > 15;

    return { isToday, isNow, isPast, isFuture, diffMins, scheduled };
  };

  // Filtered list
  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      // Time filter
      if (timeFilter === "today") {
        const aptDateStr = toLocalDateStr(new Date(apt.scheduledAt));
        if (aptDateStr !== todayDateStr) return false;
      }

      // Status filter
      if (statusFilter !== "ALL" && apt.status !== statusFilter) {
        return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const pName = `${apt.patient?.firstName || ""} ${
          apt.patient?.lastName || ""
        }`.toLowerCase();
        const mrn = (apt.patient?.medicalRecordNo || "").toLowerCase();
        const reason = (apt.reason || "").toLowerCase();
        if (!pName.includes(q) && !mrn.includes(q) && !reason.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [appointments, timeFilter, statusFilter, searchQuery, todayDateStr]);

  // Find active ongoing consultation if any
  const ongoingConsultation = useMemo(() => {
    return appointments.find((apt) => apt.status === "IN_PROGRESS");
  }, [appointments]);

  // Statistics
  const stats = useMemo(() => {
    let todayCount = 0;
    let inSessionCount = 0;
    let waitingCount = 0;
    let completedCount = 0;

    appointments.forEach((apt) => {
      const isToday =
        toLocalDateStr(new Date(apt.scheduledAt)) === todayDateStr;
      if (isToday) todayCount++;
      if (apt.status === "IN_PROGRESS") inSessionCount++;
      if (apt.status === "CHECKED_IN") waitingCount++;
      if (apt.status === "COMPLETED" && isToday) completedCount++;
    });

    return { todayCount, inSessionCount, waitingCount, completedCount };
  }, [appointments, todayDateStr]);

  // Synchronize ongoing session with fresh appointment data from query
  useEffect(() => {
    if (!appointments || appointments.length === 0) return;
    try {
      const raw = localStorage.getItem(ACTIVE_CONSULTATION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const match = appointments.find((a) => a.id === parsed.appointmentId);
        if (match) {
          if (match.status === "COMPLETED" || match.status === "CANCELLED") {
            localStorage.removeItem(ACTIVE_CONSULTATION_STORAGE_KEY);
            setIsConsultationOpen(false);
            setActiveConsultationApt(null);
          } else {
            setActiveConsultationApt(match);
          }
        }
      }
    } catch {}
  }, [appointments]);

  // Start or resume session with patient
  const handleStartOrResumeSession = (apt: Appointment) => {
    if (apt.status === "IN_PROGRESS") {
      // Already in session, open consultation immediately and persist session
      if (typeof window !== "undefined") {
        localStorage.setItem(
          ACTIVE_CONSULTATION_STORAGE_KEY,
          JSON.stringify({
            appointmentId: apt.id,
            patientId: apt.patientId,
            appointment: apt,
            resumedAt: Date.now(),
          }),
        );
      }
      setActiveConsultationApt(apt);
      setIsConsultationOpen(true);
      return;
    }

    // Start encounter (transitions appointment to IN_PROGRESS and starts encounter)
    startEncounterMutation.mutate(
      {
        appointmentId: apt.id,
        patientId: apt.patientId,
        locationId: apt.locationId,
        departmentId: apt.departmentId || undefined,
        clinicianId: user?.id,
        type: "OUTPATIENT",
        chiefComplaint: apt.reason || undefined,
      },
      {
        onSuccess: () => {
          const updatedApt = {
            ...apt,
            status: "IN_PROGRESS" as AppointmentStatus,
          };
          if (typeof window !== "undefined") {
            localStorage.setItem(
              ACTIVE_CONSULTATION_STORAGE_KEY,
              JSON.stringify({
                appointmentId: apt.id,
                patientId: apt.patientId,
                appointment: updatedApt,
                startedAt: Date.now(),
              }),
            );
          }
          setActiveConsultationApt(updatedApt);
          setIsConsultationOpen(true);
          refetch();
        },
      },
    );
  };

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case "IN_PROGRESS":
        return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300";
      case "CHECKED_IN":
        return "border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300";
      case "CONFIRMED":
        return "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300";
      case "COMPLETED":
        return "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
      case "CANCELLED":
        return "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300";
      default:
        return "border-muted bg-muted/40 text-muted-foreground";
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              My Appointments & Consultations
            </h1>
            <Badge
              variant="outline"
              className="rounded-lg border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
            >
              {fullName}
              {roleLabel ? ` · ${roleLabel}` : ""}
            </Badge>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Manage your patient schedule, initiate active clinical encounters,
            and document consultations.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-9 w-full gap-1.5 rounded-xl text-xs sm:w-auto"
        >
          <RotateCcw
            className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh Schedule
        </Button>
      </div>

      {/* Persistent Ongoing Consultation Banner */}
      {ongoingConsultation && (
        <Card className="animate-in fade-in rounded-2xl border-2 border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-teal-500/10 p-3 shadow-md sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative shrink-0">
                <PatientAvatar
                  patient={ongoingConsultation.patient}
                  className="size-10"
                />
                <span className="absolute -right-1 -top-1 flex size-3.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex size-3.5 rounded-full bg-amber-500"></span>
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h4 className="text-sm font-bold text-foreground">
                    Active session with{" "}
                    <span className="text-amber-800 underline dark:text-amber-200">
                      {ongoingConsultation.patient?.firstName}{" "}
                      {ongoingConsultation.patient?.lastName}
                    </span>
                  </h4>
                  <Badge
                    variant="outline"
                    className="bg-background/80 font-mono text-[10px]"
                  >
                    MRN: {ongoingConsultation.patient?.medicalRecordNo || "N/A"}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  You are currently consulting with this patient. Keep notes
                  updated and conclude the visit when ready.
                </p>
              </div>
            </div>

            <Button
              size="sm"
              className="h-9 w-full gap-1.5 rounded-xl bg-amber-600 px-4 text-xs font-semibold text-white shadow-xs hover:bg-amber-700 sm:w-auto"
              onClick={() => handleStartOrResumeSession(ongoingConsultation)}
            >
              <Activity className="size-4 animate-pulse" />
              Resume Consultation
            </Button>
          </div>
        </Card>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card className="rounded-2xl border border-border/60 bg-card/60 p-3 shadow-xs backdrop-blur-md sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs">
              Today's Total
            </span>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
              <CalendarCheck className="size-4" />
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="text-2xl font-bold text-foreground">
              {stats.todayCount}
            </span>
            <span className="text-xs text-muted-foreground">
              scheduled today
            </span>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/60 bg-card/60 p-3 shadow-xs backdrop-blur-md sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs">
              In Session
            </span>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Activity className="size-4" />
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="text-2xl font-bold text-foreground">
              {stats.inSessionCount}
            </span>
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
              with patient now
            </span>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/60 bg-card/60 p-3 shadow-xs backdrop-blur-md sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs">
              Checked In
            </span>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600">
              <UserCheck className="size-4" />
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="text-2xl font-bold text-foreground">
              {stats.waitingCount}
            </span>
            <span className="text-xs text-muted-foreground">
              waiting in queue
            </span>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/60 bg-card/60 p-3 shadow-xs backdrop-blur-md sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs">
              Completed
            </span>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="text-2xl font-bold text-foreground">
              {stats.completedCount}
            </span>
            <span className="text-xs text-muted-foreground">
              consultations today
            </span>
          </div>
        </Card>
      </div>

      {/* Filter and Control Bar */}
      <Card className="rounded-2xl border border-border/60 bg-card/50 p-3 shadow-xs backdrop-blur-md sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Time Filter Tabs */}
          <Tabs
            value={timeFilter}
            onValueChange={(val) => setTimeFilter(val as "all" | "today")}
            className="w-full lg:w-auto"
          >
            <TabsList className="grid h-9 w-full grid-cols-2 rounded-xl bg-muted/60 p-1 lg:inline-flex lg:w-auto">
              <TabsTrigger
                value="today"
                className="gap-1.5 rounded-lg text-xs font-semibold"
              >
                <Calendar className="size-3.5" />
                Today
              </TabsTrigger>
              <TabsTrigger
                value="all"
                className="gap-1.5 rounded-lg text-xs font-semibold"
              >
                <Clock className="size-3.5" />
                All Dates
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Search Input */}
          <div className="relative w-full lg:max-w-sm lg:flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search patient name, MRN, reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 rounded-xl pl-9 text-xs"
            />
          </div>

          {/* Status Select */}
          <Select
            value={statusFilter}
            onValueChange={(val) => setStatusFilter(val)}
          >
            <SelectTrigger className="h-9 w-full rounded-xl text-xs lg:w-[160px]">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="IN_PROGRESS">In Session</SelectItem>
              <SelectItem value="CHECKED_IN">Checked In</SelectItem>
              <SelectItem value="CONFIRMED">Confirmed</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Error Banner */}
      {isError && (
        <Card className="rounded-2xl border-rose-500/40 bg-rose-500/10 p-4">
          <div className="flex flex-col gap-3 text-rose-700 dark:text-rose-300 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-start gap-3">
              <AlertCircle className="size-5 shrink-0" />
              <div className="text-xs">
                <p className="font-bold">Failed to load appointments</p>
                <p>
                  {getApiErrorMessage(
                    error,
                    "An error occurred while fetching your appointments.",
                  )}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => refetch()}
              className="h-8 rounded-lg text-xs sm:ml-auto"
            >
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Appointments List / Grid */}
      {isLoading ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-border/80 p-8 text-center sm:p-12">
          <div className="mx-auto flex size-10 animate-pulse items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Stethoscope className="size-5" />
          </div>
          <p className="text-xs font-medium text-muted-foreground">
            Loading your appointments...
          </p>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-border/80 p-8 text-center sm:p-12">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <CalendarCheck className="size-6" />
          </div>
          <h4 className="text-sm font-bold text-foreground">
            No appointments found
          </h4>
          <p className="mx-auto max-w-sm text-xs text-muted-foreground">
            {timeFilter === "today"
              ? "You do not have any patient appointments scheduled for today matching your filters."
              : "No appointments assigned to you match the selected criteria."}
          </p>
          {timeFilter === "today" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTimeFilter("all")}
              className="mt-2 h-8 rounded-xl text-xs"
            >
              View All Dates
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredAppointments.map((apt) => {
            const timing = getAppointmentTiming(
              apt.scheduledAt,
              apt.durationMinutes,
            );
            const patientName =
              `${apt.patient?.firstName || ""} ${
                apt.patient?.lastName || ""
              }`.trim() || "Unknown Patient";

            const formattedTime = timing.scheduled.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
            const formattedDate = timing.scheduled.toLocaleDateString(
              undefined,
              {
                weekday: "short",
                month: "short",
                day: "numeric",
              },
            );

            const isInSession = apt.status === "IN_PROGRESS";
            const isCompleted = apt.status === "COMPLETED";
            const isCheckedIn = apt.status === "CHECKED_IN";
            const canStartSession =
              !isCompleted &&
              apt.status !== "CANCELLED" &&
              (timing.isNow || isCheckedIn || timing.isToday || isInSession);

            return (
              <Card
                key={apt.id}
                className={`overflow-hidden rounded-2xl border shadow-xs transition-all duration-200 hover:shadow-md ${
                  isInSession
                    ? "border-amber-500/50 bg-amber-500/5 ring-1 ring-amber-500/20"
                    : timing.isNow && !isCompleted
                      ? "border-teal-500/50 bg-teal-500/5 ring-1 ring-teal-500/20"
                      : "border-border/60 bg-card/60 backdrop-blur-md"
                }`}
              >
                <CardContent className="space-y-3.5 p-3 sm:p-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <PatientAvatar patient={apt.patient} />
                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-bold text-foreground">
                          {patientName}
                        </h4>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">
                          MRN: {apt.patient?.medicalRecordNo || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge
                        variant="outline"
                        className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${getStatusBadge(
                          apt.status,
                        )}`}
                      >
                        {apt.status === "IN_PROGRESS"
                          ? "In Session"
                          : apt.status}
                      </Badge>

                      {timing.isNow && !isCompleted && !isInSession && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-teal-600 dark:text-teal-400">
                          <span className="size-1.5 animate-pulse rounded-full bg-teal-500" />
                          Time is Now
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Schedule & Room Info */}
                  <div className="grid grid-cols-2 gap-3 border-t border-border/40 pt-3 text-xs">
                    <div className="min-w-0 space-y-1">
                      <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <Calendar className="size-3 shrink-0 text-sky-500" />
                        Scheduled
                      </span>
                      <p className="truncate text-xs font-semibold text-foreground">
                        {formattedDate}
                      </p>
                      <p className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                        <Clock className="size-3 shrink-0" />
                        <span className="truncate">
                          {formattedTime} ({apt.durationMinutes}m)
                        </span>
                      </p>
                    </div>

                    <div className="min-w-0 space-y-1">
                      <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <MapPin className="size-3 shrink-0 text-teal-500" />
                        Room / Dept
                      </span>
                      <p className="truncate text-xs font-semibold text-foreground">
                        {apt.location?.name || "Main Clinic"}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {apt.department?.name || "General Care"}
                      </p>
                    </div>
                  </div>

                  {/* Reason for Visit */}
                  {apt.reason && (
                    <div className="rounded-xl bg-muted/30 p-2.5 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        Complaint:{" "}
                      </span>
                      <span className="break-words">{apt.reason}</span>
                    </div>
                  )}

                  {/* Quick Action Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-border/40 pt-3">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-9 gap-1 rounded-lg text-xs text-muted-foreground hover:text-foreground sm:h-8"
                      onClick={() => setDetailsApt(apt)}
                    >
                      <Eye className="size-3.5" />
                      Details
                    </Button>

                    <div className="ml-auto flex flex-1 items-center justify-end gap-1.5 sm:flex-none">
                      {/* IN SESSION / START SESSION BUTTON */}
                      {isInSession ? (
                        <Button
                          size="sm"
                          className="h-9 flex-1 gap-1.5 rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white shadow-xs hover:bg-amber-700 sm:h-8 sm:flex-none"
                          onClick={() => handleStartOrResumeSession(apt)}
                        >
                          <Activity className="size-3.5 animate-pulse" />
                          In Session
                        </Button>
                      ) : canStartSession ? (
                        <Button
                          size="sm"
                          disabled={startEncounterMutation.isPending}
                          className={`h-9 flex-1 gap-1.5 rounded-lg px-3 text-xs font-semibold text-white shadow-xs sm:h-8 sm:flex-none ${
                            timing.isNow || isCheckedIn
                              ? "bg-teal-600 hover:bg-teal-700"
                              : "bg-sky-600 hover:bg-sky-700"
                          }`}
                          onClick={() => handleStartOrResumeSession(apt)}
                        >
                          <Play className="size-3.5 fill-current" />
                          {startEncounterMutation.isPending
                            ? "Starting..."
                            : "Start Session"}
                        </Button>
                      ) : isCompleted ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-9 flex-1 gap-1.5 rounded-lg border-emerald-500/30 px-3 text-xs text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300 sm:h-8 sm:flex-none"
                          onClick={() => {
                            setActiveConsultationApt(apt);
                            setIsConsultationOpen(true);
                          }}
                        >
                          <CheckCircle2 className="size-3.5" />
                          Review Encounter
                        </Button>
                      ) : null}

                      {!isCompleted &&
                        apt.status !== "CANCELLED" &&
                        !isInSession && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-9 rounded-lg px-2.5 text-xs sm:h-8 sm:px-2"
                              onClick={() => setRescheduleApt(apt)}
                              title="Reschedule Appointment"
                              aria-label="Reschedule appointment"
                            >
                              <RotateCcw className="size-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-9 rounded-lg border-rose-500/30 px-2.5 text-xs text-rose-600 hover:bg-rose-500/10 sm:h-8 sm:px-2"
                              onClick={() => setCancelApt(apt)}
                              title="Cancel Appointment"
                              aria-label="Cancel appointment"
                            >
                              <XCircle className="size-3.5" />
                            </Button>
                          </>
                        )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pt-2">
          <AppPagination
            page={query.page || 1}
            limit={query.limit || 12}
            total={total}
            onPageChange={(p) => updateQuery({ page: p })}
          />
        </div>
      )}

      {/* Consultation & Encounter Modal */}
      <ConsultationSessionModal
        isOpen={isConsultationOpen}
        onClose={() => {
          setIsConsultationOpen(false);
          setActiveConsultationApt(null);
          if (typeof window !== "undefined") {
            localStorage.removeItem(ACTIVE_CONSULTATION_STORAGE_KEY);
          }
        }}
        appointment={activeConsultationApt}
        onSessionEnded={() => {
          if (typeof window !== "undefined") {
            localStorage.removeItem(ACTIVE_CONSULTATION_STORAGE_KEY);
          }
          setIsConsultationOpen(false);
          setActiveConsultationApt(null);
          refetch();
        }}
      />

      {/* Details Dialog */}
      <AppointmentDetailsDialog
        open={!!detailsApt}
        onOpenChange={(open) => !open && setDetailsApt(null)}
        appointment={detailsApt}
        onUpdateStatus={(apt, status) => {
          if (status === "IN_PROGRESS") {
            setDetailsApt(null);
            handleStartOrResumeSession(apt);
            return;
          }
          updateStatusMutation.mutate({ id: apt.id, status });
          setDetailsApt({ ...apt, status });
        }}
        onReschedule={(apt) => {
          setDetailsApt(null);
          setRescheduleApt(apt);
        }}
        onCancel={(apt) => {
          setDetailsApt(null);
          setCancelApt(apt);
        }}
      />

      {/* Reschedule Dialog */}
      <RescheduleAppointmentDialog
        open={!!rescheduleApt}
        onOpenChange={(open) => !open && setRescheduleApt(null)}
        appointment={rescheduleApt}
        onSuccess={() => refetch()}
      />

      {/* Cancel Dialog */}
      <CancelAppointmentDialog
        open={!!cancelApt}
        onOpenChange={(open) => !open && setCancelApt(null)}
        appointment={cancelApt}
        onSuccess={() => refetch()}
      />
    </div>
  );
}
