"use client";

import {
  Calendar,
  CalendarCheck,
  Clock,
  Building2,
  MapPin,
  User,
  UserCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileText,
  Phone,
  Mail,
  Activity,
  Hash,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Appointment, AppointmentStatus } from "@/interface/appointment";
import { useAppointmentChangeRequestsQuery } from "@/hooks/query/appointments";
import { useRespondToAppointmentChangeRequestMutation } from "@/hooks/mutation/appointments";
import { useAuthStore } from "@/stores/auth-store";

interface AppointmentDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Appointment | null;
  currentUserId?: string | null;
  onReschedule?: (appointment: Appointment) => void;
  onCancel?: (appointment: Appointment) => void;
  onUpdateStatus?: (
    appointment: Appointment,
    status: AppointmentStatus,
  ) => void;
}

export function AppointmentDetailsDialog({
  open,
  onOpenChange,
  appointment,
  currentUserId,
  onReschedule,
  onCancel,
  onUpdateStatus,
}: AppointmentDetailsDialogProps) {
  const { user } = useAuthStore();
  const effectiveUserId = currentUserId ?? user?.id;

  const isAssignedClinician = Boolean(
    effectiveUserId &&
    appointment &&
    (appointment.clinicianId === effectiveUserId ||
      appointment.clinician?.id === effectiveUserId),
  );
  const clinicianName = appointment?.clinician
    ? `${appointment.clinician.firstName} ${appointment.clinician.lastName}`
    : "Assigned Clinician";

  const { data: changeRequests = [] } = useAppointmentChangeRequestsQuery(
    open ? appointment?.id : undefined,
    isAssignedClinician,
  );
  const respondToChangeRequest = useRespondToAppointmentChangeRequestMutation();
  if (!appointment) return null;

  const pendingPatientRequest = changeRequests.find(
    (request) =>
      request.status === "PENDING" && request.proposedBy === "PATIENT",
  );

  const patientName =
    `${appointment.patient?.firstName ?? ""} ${appointment.patient?.lastName ?? ""}`.trim() ||
    "Unknown Patient";
  const initials =
    `${appointment.patient?.firstName?.[0] ?? ""}${appointment.patient?.lastName?.[0] ?? ""}`.toUpperCase() ||
    "PT";

  const scheduledDate = new Date(appointment.scheduledAt);
  const formattedDate = scheduledDate.toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const formattedTime = scheduledDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case "CONFIRMED":
        return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300";
      case "CHECKED_IN":
        return "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300";
      case "IN_PROGRESS":
        return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300";
      case "COMPLETED":
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
      case "CANCELLED":
        return "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300";
      case "NO_SHOW":
        return "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300";
      default:
        return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl p-6">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CalendarCheck className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold">
                  Appointment Details
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Consultation record & schedule timeline
                </DialogDescription>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`font-semibold uppercase tracking-wider text-[11px] px-2.5 py-0.5 rounded-lg ${getStatusBadge(
                appointment.status,
              )}`}
            >
              {appointment.status}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Patient Card */}
          <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 p-3.5">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-teal-500/20 text-foreground font-bold text-sm border border-sky-500/30">
                {initials}
              </div>
              <div>
                <h4 className="font-bold text-sm text-foreground">
                  {patientName}
                </h4>
                <p className="text-xs text-muted-foreground font-mono">
                  MRN: {appointment.patient?.medicalRecordNo || "N/A"}
                </p>
              </div>
            </div>
            {appointment.queueNumber && (
              <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                  Queue Ticket
                </span>
                <span className="text-base font-extrabold text-primary font-mono">
                  #{appointment.queueNumber}
                </span>
              </div>
            )}
          </div>

          {/* Schedule Info Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/60 bg-background/50 p-3 space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Calendar className="size-3 text-sky-500" />
                Date & Time
              </span>
              <p className="text-xs font-bold text-foreground">
                {formattedDate}
              </p>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1 font-mono">
                <Clock className="size-3" />
                {formattedTime} ({appointment.durationMinutes} mins)
              </p>
            </div>

            <div className="rounded-xl border border-border/60 bg-background/50 p-3 space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <MapPin className="size-3 text-teal-500" />
                Facility Location
              </span>
              <p className="text-xs font-bold text-foreground truncate">
                {appointment.location?.name || "Main Clinic"}
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                {appointment.department?.name || "General Outpatient"}
              </p>
            </div>
          </div>

          {/* Clinician & Contact info */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1 rounded-xl border border-border/60 bg-background/50 p-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <User className="size-3 text-purple-500" />
                Attending Clinician
              </span>
              <p className="font-semibold text-foreground truncate">
                {appointment.clinician
                  ? appointment.clinician.firstName
                      .toLowerCase()
                      .startsWith("dr")
                    ? `${appointment.clinician.firstName} ${appointment.clinician.lastName}`
                    : `Dr. ${appointment.clinician.firstName} ${appointment.clinician.lastName}`
                  : "Unassigned (Walk-in / Pool)"}
              </p>
              {appointment.clinician?.email && (
                <p className="text-[10px] text-muted-foreground truncate font-mono">
                  {appointment.clinician.email}
                </p>
              )}
            </div>

            <div className="space-y-1 rounded-xl border border-border/60 bg-background/50 p-3">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Phone className="size-3 text-emerald-500" />
                Patient Contact
              </span>
              <p className="font-semibold text-foreground font-mono truncate">
                {appointment.patient?.phone || "No phone listed"}
              </p>
              {appointment.patient?.email && (
                <p className="text-[10px] text-muted-foreground truncate font-mono">
                  {appointment.patient.email}
                </p>
              )}
            </div>
          </div>

          {/* Reason & Notes */}
          <div className="rounded-xl border border-border/60 bg-background/50 p-3 space-y-2">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <FileText className="size-3 text-primary" />
                Reason for Visit
              </span>
              <p className="text-xs font-medium text-foreground mt-0.5">
                {appointment.reason || "General Consultation"}
              </p>
            </div>

            {appointment.notes && (
              <div className="pt-2 border-t border-border/40">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Clinical Notes
                </span>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed whitespace-pre-wrap">
                  {appointment.notes}
                </p>
              </div>
            )}
          </div>

          {pendingPatientRequest && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Patient requested a new time
              </span>
              <p className="text-xs font-semibold text-foreground">
                {new Date(pendingPatientRequest.proposedAt).toLocaleString()} (
                {pendingPatientRequest.durationMinutes} mins)
              </p>
              {pendingPatientRequest.message && (
                <p className="text-xs text-muted-foreground">
                  {pendingPatientRequest.message}
                </p>
              )}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="h-7 text-[11px]"
                  disabled={respondToChangeRequest.isPending}
                  onClick={() =>
                    respondToChangeRequest.mutate({
                      appointmentId: appointment.id,
                      requestId: pendingPatientRequest.id,
                      accept: true,
                    })
                  }
                >
                  Accept proposed time
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-[11px]"
                  disabled={respondToChangeRequest.isPending}
                  onClick={() =>
                    respondToChangeRequest.mutate({
                      appointmentId: appointment.id,
                      requestId: pendingPatientRequest.id,
                      accept: false,
                    })
                  }
                >
                  Decline
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/40">
          <div className="flex items-center gap-2">
            {/* Front Desk Check In */}
            {appointment.status === "CONFIRMED" && onUpdateStatus && (
              <Button
                size="sm"
                className="h-8 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs gap-1 font-semibold"
                onClick={() => onUpdateStatus(appointment, "CHECKED_IN")}
              >
                <UserCheck className="size-3.5" />
                Check In Patient
              </Button>
            )}

            {/* Start Session - Only assigned doctor or nurse */}
            {appointment.status === "CHECKED_IN" &&
              onUpdateStatus &&
              (isAssignedClinician ? (
                <Button
                  size="sm"
                  className="h-8 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1 font-semibold"
                  onClick={() => onUpdateStatus(appointment, "IN_PROGRESS")}
                >
                  <Activity className="size-3.5" />
                  Start Encounter
                </Button>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/40 px-3 py-1.5 rounded-lg border border-border/40">
                  <AlertCircle className="size-3.5 text-amber-500 shrink-0" />
                  <span>
                    Awaiting assigned clinician ({clinicianName}) to start
                    session
                  </span>
                </div>
              ))}

            {/* In Progress Session - Resume or Complete only by assigned doctor or nurse */}
            {appointment.status === "IN_PROGRESS" &&
              onUpdateStatus &&
              (isAssignedClinician ? (
                <>
                  <Button
                    size="sm"
                    className="h-8 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs gap-1 font-semibold"
                    onClick={() => {
                      onOpenChange(false);
                      onUpdateStatus(appointment, "IN_PROGRESS");
                    }}
                  >
                    <Activity className="size-3.5 animate-pulse" />
                    Resume Session
                  </Button>
                  <Button
                    size="sm"
                    className="h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1 font-semibold"
                    onClick={() => onUpdateStatus(appointment, "COMPLETED")}
                  >
                    <CheckCircle2 className="size-3.5" />
                    Complete Visit
                  </Button>
                </>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20">
                  <Activity className="size-3.5 text-amber-600 shrink-0 animate-pulse" />
                  <span>
                    Consultation in progress with {clinicianName} (Only assigned
                    clinician can mutate or complete visit)
                  </span>
                </div>
              ))}
          </div>

          {isAssignedClinician && (
            <div className="flex items-center gap-2">
              {appointment.status !== "COMPLETED" &&
                appointment.status !== "CANCELLED" && (
                  <>
                    {onReschedule && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-xl text-xs gap-1"
                        onClick={() => onReschedule(appointment)}
                      >
                        <RotateCcw className="size-3.5" />
                        Reschedule
                      </Button>
                    )}

                    {onCancel && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-xl text-xs gap-1 border-rose-500/30 text-rose-600 hover:bg-rose-500/10 hover:text-rose-700"
                        onClick={() => onCancel(appointment)}
                      >
                        <XCircle className="size-3.5" />
                        Cancel
                      </Button>
                    )}
                  </>
                )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
