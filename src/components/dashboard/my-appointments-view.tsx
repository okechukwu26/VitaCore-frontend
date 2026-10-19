"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Activity,
  AlertCircle,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Filter,
  MapPin,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Stethoscope,
  User,
  UserCheck,
  Users,
  Eye,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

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

export function MyAppointmentsView() {
  const user = useAuthStore((state) => state.user);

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
          if (parsed?.appointment && parsed.appointment.status !== "COMPLETED") {
            return parsed.appointment;
          }
        }
      } catch { }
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
    } catch { }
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
    }
  );

  const appointments = (data?.data?.result ?? []) as Appointment[];
  const total = data?.data?.totalInDb ?? data?.data?.total ?? 0;
  const calculatedTotalPages = Math.ceil(total / (query.limit || 12)) || 1;
  const totalPages = data?.data?.totalPages ?? calculatedTotalPages;

  // Time & Status checks
  const now = new Date();
  const todayDateStr = now.toISOString().split("T")[0];

  // Helper to determine appointment time status
  const getAppointmentTiming = (scheduledAtStr: string, durationMinutes = 30) => {
    const scheduled = new Date(scheduledAtStr);
    const isToday = scheduled.toISOString().split("T")[0] === todayDateStr;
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
        const aptDateStr = new Date(apt.scheduledAt).toISOString().split("T")[0];
        if (aptDateStr !== todayDateStr) return false;
      }

      // Status filter
      if (statusFilter !== "ALL" && apt.status !== statusFilter) {
        return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const pName = `${apt.patient?.firstName || ""} ${apt.patient?.lastName || ""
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
        new Date(apt.scheduledAt).toISOString().split("T")[0] === todayDateStr;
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
    } catch { }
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
          })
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
          const updatedApt = { ...apt, status: "IN_PROGRESS" as AppointmentStatus };
          if (typeof window !== "undefined") {
            localStorage.setItem(
              ACTIVE_CONSULTATION_STORAGE_KEY,
              JSON.stringify({
                appointmentId: apt.id,
                patientId: apt.patientId,
                appointment: updatedApt,
                startedAt: Date.now(),
              })
            );
          }
          setActiveConsultationApt(updatedApt);
          setIsConsultationOpen(true);
          refetch();
        },
      }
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
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              My Appointments & Consultations
            </h1>
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/30 text-xs font-semibold px-2.5 py-0.5 rounded-lg"
            >
              Dr. {user?.firstName} {user?.lastName}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your patient schedule, initiate active clinical encounters, and document consultations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-xl text-xs h-9 gap-1.5"
          >
            <RotateCcw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
            Refresh Schedule
          </Button>
        </div>
      </div>

      {/* Persistent Ongoing Consultation Banner */}
      {ongoingConsultation && (
        <Card className="rounded-2xl border-2 border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-teal-500/10 p-4 shadow-md animate-in fade-in">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="relative flex size-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full size-3.5 bg-amber-500"></span>
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-foreground">
                    Active Session in Progress with{" "}
                    <span className="text-amber-800 dark:text-amber-200 underline">
                      {ongoingConsultation.patient?.firstName}{" "}
                      {ongoingConsultation.patient?.lastName}
                    </span>
                  </h4>
                  <Badge
                    variant="outline"
                    className="font-mono text-[10px] bg-background/80"
                  >
                    MRN: {ongoingConsultation.patient?.medicalRecordNo || "N/A"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  You are currently consulting with this patient. Keep notes updated and conclude the visit when ready.
                </p>
              </div>
            </div>

            <Button
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs h-9 px-4 rounded-xl shadow-xs gap-1.5"
              onClick={() => handleStartOrResumeSession(ongoingConsultation)}
            >
              <Activity className="size-4 animate-pulse" />
              Resume Consultation
            </Button>
          </div>
        </Card>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Today's Total
            </span>
            <div className="flex size-8 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
              <CalendarCheck className="size-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">
              {stats.todayCount}
            </span>
            <span className="text-xs text-muted-foreground">scheduled today</span>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              In Session
            </span>
            <div className="flex size-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Activity className="size-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">
              {stats.inSessionCount}
            </span>
            <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
              with patient now
            </span>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Checked In
            </span>
            <div className="flex size-8 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600">
              <UserCheck className="size-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">
              {stats.waitingCount}
            </span>
            <span className="text-xs text-muted-foreground">waiting in queue</span>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Completed
            </span>
            <div className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">
              {stats.completedCount}
            </span>
            <span className="text-xs text-muted-foreground">consultations today</span>
          </div>
        </Card>
      </div>

      {/* Filter and Control Bar */}
      <Card className="rounded-2xl border border-border/60 bg-card/50 backdrop-blur-md shadow-xs p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Time Filter Tabs */}
          <Tabs
            value={timeFilter}
            onValueChange={(val: any) => setTimeFilter(val)}
            className="w-auto"
          >
            <TabsList className="h-9 bg-muted/60 p-1 rounded-xl">
              <TabsTrigger
                value="today"
                className="text-xs rounded-lg font-semibold gap-1.5"
              >
                <Calendar className="size-3.5" />
                Today's Schedule
              </TabsTrigger>
              <TabsTrigger
                value="all"
                className="text-xs rounded-lg font-semibold gap-1.5"
              >
                <Clock className="size-3.5" />
                All Dates
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search patient name, MRN, reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xl"
            />
          </div>

          {/* Status Select */}
          <Select
            value={statusFilter}
            onValueChange={(val) => setStatusFilter(val)}
          >
            <SelectTrigger className="w-[160px] h-9 text-xs rounded-xl">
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
          <div className="flex items-center gap-3 text-rose-700 dark:text-rose-300">
            <AlertCircle className="size-5 shrink-0" />
            <div className="text-xs">
              <p className="font-bold">Failed to load appointments</p>
              <p>{getApiErrorMessage(error, "An error occurred while fetching your appointments.")}</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => refetch()}
              className="ml-auto text-xs h-8 rounded-lg"
            >
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Appointments List / Grid */}
      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-border/80 p-12 text-center space-y-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary mx-auto animate-pulse">
            <Stethoscope className="size-5" />
          </div>
          <p className="text-xs text-muted-foreground font-medium">
            Loading your appointments...
          </p>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 p-12 text-center space-y-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground mx-auto">
            <CalendarCheck className="size-6" />
          </div>
          <h4 className="font-bold text-sm text-foreground">
            No appointments found
          </h4>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            {timeFilter === "today"
              ? "You do not have any patient appointments scheduled for today matching your filters."
              : "No appointments assigned to you match the selected criteria."}
          </p>
          {timeFilter === "today" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTimeFilter("all")}
              className="text-xs rounded-xl h-8 mt-2"
            >
              View All Dates
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAppointments.map((apt) => {
            const timing = getAppointmentTiming(
              apt.scheduledAt,
              apt.durationMinutes
            );
            const patientName = `${apt.patient?.firstName || ""} ${apt.patient?.lastName || ""
              }`.trim() || "Unknown Patient";
            const patientInitials = `${apt.patient?.firstName?.[0] || ""}${apt.patient?.lastName?.[0] || ""
              }`.toUpperCase() || "PT";

            const formattedTime = timing.scheduled.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
            const formattedDate = timing.scheduled.toLocaleDateString(undefined, {
              weekday: "short",
              month: "short",
              day: "numeric",
            });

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
                className={`rounded-2xl border transition-all duration-200 overflow-hidden shadow-xs hover:shadow-md ${isInSession
                  ? "border-amber-500/50 bg-amber-500/5 ring-1 ring-amber-500/20"
                  : timing.isNow && !isCompleted
                    ? "border-teal-500/50 bg-teal-500/5 ring-1 ring-teal-500/20"
                    : "border-border/60 bg-card/60 backdrop-blur-md"
                  }`}
              >
                <CardContent className="p-4 space-y-3.5">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-teal-500/20 text-foreground font-bold text-xs border border-sky-500/30">
                        {patientInitials}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-foreground">
                          {patientName}
                        </h4>
                        <p className="text-[11px] text-muted-foreground font-mono">
                          MRN: {apt.patient?.medicalRecordNo || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <Badge
                        variant="outline"
                        className={`font-semibold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-lg ${getStatusBadge(
                          apt.status
                        )}`}
                      >
                        {apt.status === "IN_PROGRESS" ? "In Session" : apt.status}
                      </Badge>

                      {timing.isNow && !isCompleted && !isInSession && (
                        <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-teal-500 animate-pulse" />
                          Time is Now
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Schedule & Room Info */}
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-border/40">
                    <div className="space-y-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                        <Calendar className="size-3 text-sky-500" />
                        Scheduled
                      </span>
                      <p className="font-semibold text-foreground text-xs">
                        {formattedDate}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-mono flex items-center gap-1">
                        <Clock className="size-3" />
                        {formattedTime} ({apt.durationMinutes}m)
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                        <MapPin className="size-3 text-teal-500" />
                        Room / Dept
                      </span>
                      <p className="font-semibold text-foreground text-xs truncate">
                        {apt.location?.name || "Main Clinic"}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {apt.department?.name || "General Care"}
                      </p>
                    </div>
                  </div>

                  {/* Reason for Visit */}
                  {apt.reason && (
                    <div className="rounded-xl bg-muted/30 p-2.5 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Complaint: </span>
                      {apt.reason}
                    </div>
                  )}

                  {/* Quick Action Buttons */}
                  <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-border/40">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 rounded-lg text-xs gap-1 text-muted-foreground hover:text-foreground"
                      onClick={() => setDetailsApt(apt)}
                    >
                      <Eye className="size-3.5" />
                      Details
                    </Button>

                    <div className="flex items-center gap-1.5 ml-auto">
                      {/* IN SESSION / START SESSION BUTTON */}
                      {isInSession ? (
                        <Button
                          size="sm"
                          className="h-8 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs gap-1.5 shadow-xs"
                          onClick={() => handleStartOrResumeSession(apt)}
                        >
                          <Activity className="size-3.5 animate-pulse" />
                          In Session
                        </Button>
                      ) : canStartSession ? (
                        <Button
                          size="sm"
                          disabled={startEncounterMutation.isPending}
                          className={`h-8 px-3 rounded-lg text-white font-semibold text-xs gap-1.5 shadow-xs ${timing.isNow || isCheckedIn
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
                          className="h-8 px-3 rounded-lg text-xs gap-1.5 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
                          onClick={() => {
                            setActiveConsultationApt(apt);
                            setIsConsultationOpen(true);
                          }}
                        >
                          <CheckCircle2 className="size-3.5" />
                          Review Encounter
                        </Button>
                      ) : null}

                      {!isCompleted && apt.status !== "CANCELLED" && !isInSession && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-2 rounded-lg text-xs"
                            onClick={() => setRescheduleApt(apt)}
                            title="Reschedule Appointment"
                          >
                            <RotateCcw className="size-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-2 rounded-lg text-xs border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
                            onClick={() => setCancelApt(apt)}
                            title="Cancel Appointment"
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
