"use client";

import {
  Calendar,
  Clock,
  MapPin,
  Building2,
  User,
  UserCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  Activity,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Appointment, AppointmentStatus } from "@/interface/appointment";
import { useAuthStore } from "@/stores/auth-store";

interface AppointmentCardProps {
  appointment: Appointment;
  currentUserId?: string | null;
  onViewDetails: (appointment: Appointment) => void;
  onReschedule: (appointment: Appointment) => void;
  onCancel: (appointment: Appointment) => void;
  onUpdateStatus: (appointment: Appointment, status: AppointmentStatus) => void;
}

export function AppointmentCard({
  appointment,
  currentUserId,
  onViewDetails,
  onReschedule,
  onCancel,
  onUpdateStatus,
}: AppointmentCardProps) {
  const { user } = useAuthStore();
  const effectiveUserId = currentUserId ?? user?.id;

  const isAssignedClinician = Boolean(
    effectiveUserId &&
    (appointment.clinicianId === effectiveUserId ||
      appointment.clinician?.id === effectiveUserId),
  );
  const clinicianName = appointment.clinician
    ? `${appointment.clinician.firstName} ${appointment.clinician.lastName}`
    : "Assigned Clinician";
  const patientName =
    `${appointment.patient?.firstName ?? ""} ${
      appointment.patient?.lastName ?? ""
    }`.trim() || "Unknown Patient";
  const initials =
    `${appointment.patient?.firstName?.[0] ?? ""}${
      appointment.patient?.lastName?.[0] ?? ""
    }`.toUpperCase() || "PT";

  const scheduledDate = new Date(appointment.scheduledAt);
  const formattedDate = scheduledDate.toLocaleDateString(undefined, {
    weekday: "short",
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
        return "border-info bg-info-subtle text-info dark:text-info";
      case "CHECKED_IN":
        return "border-primary bg-accent text-primary dark:text-primary";
      case "IN_PROGRESS":
        return "border-warning bg-warning-subtle text-warning dark:text-warning";
      case "COMPLETED":
        return "border-success bg-success-subtle text-success dark:text-success";
      case "CANCELLED":
        return "border-destructive bg-destructive-subtle text-destructive dark:text-destructive";
      case "NO_SHOW":
        return "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300";
      default:
        return "border-info bg-info-subtle text-info dark:text-info";
    }
  };

  return (
    <Card className="rounded-lg border border-border bg-card shadow-xs overflow-hidden">
      <CardContent className="p-4 space-y-3">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-foreground font-bold text-xs border border-info">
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

          <Badge
            variant="outline"
            className={`font-semibold uppercase tracking-wider text-xs px-2 py-0.5 rounded-lg shrink-0 ${getStatusBadge(
              appointment.status,
            )}`}
          >
            {appointment.status}
          </Badge>
        </div>

        {/* Schedule & Facility Info */}
        <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-border">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Calendar className="size-3 text-info" />
              Time
            </span>
            <p className="font-semibold text-foreground text-xs">
              {formattedDate}
            </p>
            <p className="text-xs text-muted-foreground font-mono flex items-center gap-1">
              <Clock className="size-3" />
              {formattedTime} ({appointment.durationMinutes}m)
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <MapPin className="size-3 text-primary" />
              Facility
            </span>
            <p className="font-semibold text-foreground text-xs truncate">
              {appointment.location?.name || "Main Clinic"}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {appointment.department?.name || "General"}
            </p>
          </div>
        </div>

        {/* Reason */}
        {appointment.reason && (
          <div className="rounded-lg bg-muted p-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Reason: </span>
            {appointment.reason}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-border">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 rounded-lg text-xs gap-1 text-muted-foreground hover:text-foreground"
            onClick={() => onViewDetails(appointment)}
          >
            <Eye className="size-3.5" />
            View
          </Button>

          <div className="flex items-center gap-1.5 ml-auto">
            {/* Front Desk Check In */}
            {appointment.status === "CONFIRMED" && (
              <Button
                size="sm"
                className="h-8 rounded-lg bg-accent hover:bg-accent text-accent-foreground text-xs gap-1 font-medium"
                onClick={() => onUpdateStatus(appointment, "CHECKED_IN")}
              >
                <UserCheck className="size-3" />
                Check In
              </Button>
            )}

            {/* Start Session - Only assigned doctor or nurse */}
            {appointment.status === "CHECKED_IN" &&
              (isAssignedClinician ? (
                <Button
                  size="sm"
                  className="h-8 rounded-lg bg-warning-subtle hover:bg-warning-subtle text-warning text-xs gap-1 font-semibold"
                  onClick={() => onUpdateStatus(appointment, "IN_PROGRESS")}
                >
                  <Activity className="size-3" />
                  Start
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  disabled
                  className="h-8 rounded-lg text-xs gap-1 opacity-50 cursor-not-allowed border-dashed"
                  title={`Only the assigned clinician (${clinicianName}) can start this session`}
                >
                  <Activity className="size-3" />
                  Start
                </Button>
              ))}

            {/* In Progress Session - Resume or Complete only by assigned doctor or nurse */}
            {appointment.status === "IN_PROGRESS" &&
              (isAssignedClinician ? (
                <>
                  <Button
                    size="sm"
                    className="h-8 rounded-lg bg-warning-subtle hover:bg-warning-subtle text-warning text-xs gap-1 font-semibold"
                    onClick={() => onUpdateStatus(appointment, "IN_PROGRESS")}
                    title="Resume Session"
                  >
                    <Activity className="size-3 animate-pulse" />
                    Resume
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg border-success text-success hover:bg-success-subtle text-xs gap-1 font-semibold"
                    onClick={() => onUpdateStatus(appointment, "COMPLETED")}
                    title="Complete Session"
                  >
                    <CheckCircle2 className="size-3" />
                    Complete
                  </Button>
                </>
              ) : (
                <Badge
                  variant="outline"
                  className="text-xs text-warning dark:text-warning border-warning bg-warning-subtle font-medium py-1 px-2"
                  title={`Session in progress with ${clinicianName}. Only the assigned clinician can resume or complete.`}
                >
                  In Session ({appointment.clinician?.firstName || "Clinician"})
                </Badge>
              ))}

            {/* Front Desk Reschedule & Cancel */}
            {appointment.status !== "COMPLETED" &&
              appointment.status !== "CANCELLED" && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg text-xs px-2"
                    onClick={() => onReschedule(appointment)}
                    title="Reschedule"
                  >
                    <RotateCcw className="size-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg text-xs px-2 border-destructive text-destructive hover:bg-destructive-subtle"
                    onClick={() => onCancel(appointment)}
                    title="Cancel"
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
}
