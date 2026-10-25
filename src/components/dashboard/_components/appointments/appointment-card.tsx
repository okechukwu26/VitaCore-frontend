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
    <Card className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs overflow-hidden">
      <CardContent className="p-4 space-y-3">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-teal-500/20 text-foreground font-bold text-xs border border-sky-500/30">
              {initials}
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground">
                {patientName}
              </h4>
              <p className="text-[11px] text-muted-foreground font-mono">
                MRN: {appointment.patient?.medicalRecordNo || "N/A"}
              </p>
            </div>
          </div>

          <Badge
            variant="outline"
            className={`font-semibold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-lg shrink-0 ${getStatusBadge(
              appointment.status,
            )}`}
          >
            {appointment.status}
          </Badge>
        </div>

        {/* Schedule & Facility Info */}
        <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-border/40">
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Calendar className="size-3 text-sky-500" />
              Time
            </span>
            <p className="font-semibold text-foreground text-xs">
              {formattedDate}
            </p>
            <p className="text-[11px] text-muted-foreground font-mono flex items-center gap-1">
              <Clock className="size-3" />
              {formattedTime} ({appointment.durationMinutes}m)
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <MapPin className="size-3 text-teal-500" />
              Facility
            </span>
            <p className="font-semibold text-foreground text-xs truncate">
              {appointment.location?.name || "Main Clinic"}
            </p>
            <p className="text-[11px] text-muted-foreground truncate">
              {appointment.department?.name || "General"}
            </p>
          </div>
        </div>

        {/* Reason */}
        {appointment.reason && (
          <div className="rounded-lg bg-muted/40 p-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Reason: </span>
            {appointment.reason}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-border/40">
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
                className="h-8 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs gap-1 font-medium"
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
                  className="h-8 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1 font-semibold"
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
                    className="h-8 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs gap-1 font-semibold"
                    onClick={() => onUpdateStatus(appointment, "IN_PROGRESS")}
                    title="Resume Session"
                  >
                    <Activity className="size-3 animate-pulse" />
                    Resume
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10 text-xs gap-1 font-semibold"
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
                  className="text-xs text-amber-700 dark:text-amber-300 border-amber-500/30 bg-amber-500/10 font-medium py-1 px-2"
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
                    className="h-8 rounded-lg text-xs px-2 border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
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
