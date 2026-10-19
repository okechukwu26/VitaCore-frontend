"use client";

import { useState } from "react";
import {
  CalendarCheck,
  Plus,
  Search,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Building2,
  UserCheck,
  RotateCcw,
  Filter,
  Activity,
  MapPin,
} from "lucide-react";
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
import { useGetPaginatedAppointments } from "@/hooks/query/appointments";
import { useGetAllLocations } from "@/hooks/query/location";
import { useUpdateAppointmentStatusActionMutation } from "@/hooks/mutation/appointments";
import { getApiErrorMessage } from "@/lib/api/client";
import { AppPagination } from "./_components/AppPagination";
import { BookAppointmentDialog } from "./_components/appointments/book-appointment-dialog";
import { AppointmentDetailsDialog } from "./_components/appointments/appointment-details-dialog";
import { RescheduleAppointmentDialog } from "./_components/appointments/reschedule-appointment-dialog";
import { CancelAppointmentDialog } from "./_components/appointments/cancel-appointment-dialog";
import { ConsultationSessionModal } from "./_components/appointments/consultation-session-modal";
import { useStartEncounterMutation } from "@/hooks/mutation/encounters";
import { AppointmentTable } from "./_components/appointments/appointment-table";
import { AppointmentCard } from "./_components/appointments/appointment-card";
import type { Appointment, AppointmentStatus } from "@/interface/appointment";

const ACTIVE_CONSULTATION_STORAGE_KEY = "vitalcore_active_consultation_session";

export function AppointmentsView() {
  // Modals
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isConsultationOpen, setIsConsultationOpen] = useState(() => {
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
  const [consultationApt, setConsultationApt] = useState<Appointment | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(ACTIVE_CONSULTATION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.appointment && parsed.appointment.status !== "COMPLETED") {
          return parsed.appointment;
        }
      }
    } catch {}
    return null;
  });
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);

  const startEncounterMutation = useStartEncounterMutation();

  // Paginated Appointments Hook
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    query,
    updateQuery,
    refetch,
  } = useGetPaginatedAppointments();

  const { data: locations = [] } = useGetAllLocations();

  const appointments = (data?.data?.result ?? []) as Appointment[];
  const total = data?.data?.totalInDb ?? data?.data?.total ?? 0;
  const calculatedTotalPages =
    Math.ceil(total / (query.limit || 10)) || 1;
  const totalPages = data?.data?.totalPages ?? calculatedTotalPages;

  // Mutation for quick status change
  const updateStatusAction = useUpdateAppointmentStatusActionMutation();

  function handleViewDetails(apt: Appointment) {
    setSelectedAppointment(apt);
    setIsDetailsOpen(true);
  }

  function handleReschedule(apt: Appointment) {
    setSelectedAppointment(apt);
    setIsRescheduleOpen(true);
  }

  function handleCancel(apt: Appointment) {
    setSelectedAppointment(apt);
    setIsCancelOpen(true);
  }

  function handleUpdateStatus(apt: Appointment, status: AppointmentStatus) {
    if (status === "IN_PROGRESS") {
      if (apt.status === "IN_PROGRESS") {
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
        setConsultationApt(apt);
        setIsConsultationOpen(true);
        return;
      }

      startEncounterMutation.mutate(
        {
          appointmentId: apt.id,
          patientId: apt.patientId,
          locationId: apt.locationId,
          departmentId: apt.departmentId || undefined,
          clinicianId: apt.clinicianId || undefined,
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
            setConsultationApt(updatedApt);
            setIsConsultationOpen(true);
            refetch();
          },
        }
      );
      return;
    }

    updateStatusAction.mutate(
      { id: apt.id, status },
      {
        onSuccess: () => {
          if (isDetailsOpen && selectedAppointment?.id === apt.id) {
            setSelectedAppointment({ ...apt, status });
          }
        },
      }
    );
  }

  const currentStatusFilter = query.status || "ALL";

  const statusTabs = [
    { label: "All", value: "ALL" },
    { label: "Pending", value: "PENDING" },
    { label: "Confirmed", value: "CONFIRMED" },
    { label: "Checked In", value: "CHECKED_IN" },
    { label: "In Progress", value: "IN_PROGRESS" },
    { label: "Completed", value: "COMPLETED" },
    { label: "Cancelled", value: "CANCELLED" },
  ];

  const startRecord =
    total === 0 ? 0 : (query.page - 1) * (query.limit || 10) + 1;
  const endRecord = Math.min(
    query.page * (query.limit || 10),
    total
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold"
            >
              <CalendarCheck className="size-3.5 mr-1" />
              Front Desk & Clinical Scheduling
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Total: {total} Bookings
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Appointments & Consultations
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Schedule patient encounters, manage clinic queues, check-in arrivals, and track physician availability.
          </p>
        </div>

        <Button
          onClick={() => setIsBookOpen(true)}
          className="rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold shadow-md hover:shadow-lg gap-2 self-start sm:self-auto"
        >
          <Plus className="size-4" />
          <span>Book Appointment</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Upcoming / Pending
              </p>
              <p className="text-2xl font-extrabold text-foreground mt-1">
                {appointments.filter((a) => a.status === "PENDING" || a.status === "CONFIRMED").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 border border-sky-500/20">
              <Calendar className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Checked In
              </p>
              <p className="text-2xl font-extrabold text-teal-600 mt-1">
                {appointments.filter((a) => a.status === "CHECKED_IN").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 border border-teal-500/20">
              <UserCheck className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                In Progress
              </p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {appointments.filter((a) => a.status === "IN_PROGRESS").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
              <Activity className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Completed
              </p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                {appointments.filter((a) => a.status === "COMPLETED").length}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient name, MRN, or reason for visit..."
                value={query.search || ""}
                onChange={(e) =>
                  updateQuery({ search: e.target.value, page: 1 })
                }
                className="pl-9 h-10 rounded-xl bg-background/60 text-xs shadow-xs"
              />
            </div>

            {/* Location Selector Filter */}
            <div className="w-full sm:w-56">
              <Select
                value={query.locationId || "ALL"}
                onValueChange={(val) =>
                  updateQuery({
                    locationId: val === "ALL" ? undefined : val,
                    page: 1,
                  })
                }
              >
                <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/60 text-xs">
                  <SelectValue placeholder="All Facility Locations" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="ALL">All Facility Locations</SelectItem>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status Dropdown (Mobile) */}
            <div className="w-full sm:hidden">
              <Select
                value={currentStatusFilter}
                onValueChange={(val) =>
                  updateQuery({
                    status: val === "ALL" ? undefined : val,
                    page: 1,
                  })
                }
              >
                <SelectTrigger size="lg" className="h-10 rounded-xl bg-background/60 text-xs">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {statusTabs.map((tab) => (
                    <SelectItem key={tab.value} value={tab.value}>
                      {tab.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status Tabs (Desktop pills) */}
          <div className="hidden sm:flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/40">
            <span className="text-xs font-semibold text-muted-foreground mr-1.5 flex items-center gap-1">
              <Filter className="size-3.5" />
              Status:
            </span>
            {statusTabs.map((tab) => {
              const isActive = currentStatusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() =>
                    updateQuery({
                      status: tab.value === "ALL" ? undefined : tab.value,
                      page: 1,
                    })
                  }
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/50 text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Error State Banner */}
      {isError && (
        <Card className="border-destructive/40 bg-destructive/10 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-sm text-destructive">
                Failed to load appointments
              </p>
              <p className="text-xs text-muted-foreground">
                {getApiErrorMessage(error, "Unable to load appointments schedule. Please try refreshing.")}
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

      {/* Main Content Area: Responsive Table (Desktop) / Cards (Mobile) */}
      <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs overflow-hidden">
        {/* Desktop / Tablet Table View */}
        <div className="hidden md:block">
          <AppointmentTable
            appointments={appointments}
            isLoading={isLoading || isFetching}
            onViewDetails={handleViewDetails}
            onReschedule={handleReschedule}
            onCancel={handleCancel}
            onUpdateStatus={handleUpdateStatus}
          />
        </div>

        {/* Mobile Cards View */}
        <div className="block md:hidden p-4 space-y-3">
          {isLoading || isFetching ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              <div className="mx-auto size-7 animate-spin rounded-full border-2 border-primary border-t-transparent mb-2" />
              Loading appointments...
            </div>
          ) : appointments.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              <CalendarCheck className="mx-auto size-8 text-muted-foreground/40 mb-2" />
              No appointments found.
            </div>
          ) : (
            appointments.map((apt) => (
              <AppointmentCard
                key={apt.id}
                appointment={apt}
                onViewDetails={handleViewDetails}
                onReschedule={handleReschedule}
                onCancel={handleCancel}
                onUpdateStatus={handleUpdateStatus}
              />
            ))
          )}
        </div>

        {/* Pagination Footer */}
        {total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-border/40 text-xs text-muted-foreground bg-muted/20">
            <div className="flex items-center gap-2">
              <span>
                Showing <strong className="text-foreground">{startRecord}</strong>-
                <strong className="text-foreground">{endRecord}</strong> of{" "}
                <strong className="text-foreground">{total}</strong> appointments
              </span>

              <div className="flex items-center gap-1.5 ml-3">
                <span>Per page:</span>
                <Select
                  value={String(query.limit || 10)}
                  onValueChange={(val) =>
                    updateQuery({ limit: Number(val), page: 1 })
                  }
                >
                  <SelectTrigger size="sm" className="h-7 w-16 rounded-lg text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <AppPagination
              page={query.page}
              limit={query.limit || 10}
              total={total}
              onPageChange={(page) => updateQuery({ page })}
            />
          </div>
        )}
      </Card>

      {/* Dialog Modals */}
      <BookAppointmentDialog
        open={isBookOpen}
        onOpenChange={setIsBookOpen}
        onSuccess={() => refetch()}
      />

      <AppointmentDetailsDialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        appointment={selectedAppointment}
        onReschedule={handleReschedule}
        onCancel={handleCancel}
        onUpdateStatus={handleUpdateStatus}
      />

      <RescheduleAppointmentDialog
        open={isRescheduleOpen}
        onOpenChange={setIsRescheduleOpen}
        appointment={selectedAppointment}
        onSuccess={() => refetch()}
      />

      <CancelAppointmentDialog
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        appointment={selectedAppointment}
        onSuccess={() => refetch()}
      />

      <ConsultationSessionModal
        isOpen={isConsultationOpen}
        onClose={() => {
          setIsConsultationOpen(false);
          setConsultationApt(null);
          if (typeof window !== "undefined") {
            localStorage.removeItem(ACTIVE_CONSULTATION_STORAGE_KEY);
          }
        }}
        appointment={consultationApt}
        onSessionEnded={() => {
          if (typeof window !== "undefined") {
            localStorage.removeItem(ACTIVE_CONSULTATION_STORAGE_KEY);
          }
          setIsConsultationOpen(false);
          setConsultationApt(null);
          refetch();
        }}
      />
    </div>
  );
}
