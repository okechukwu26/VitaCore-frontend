"use client";

import {
  CalendarCheck,
  Clock,
  MapPin,
  Building2,
  UserCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  Activity,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Appointment, AppointmentStatus } from "@/interface/appointment";
import { useAuthStore } from "@/stores/auth-store";

interface AppointmentTableProps {
  appointments: Appointment[];
  isLoading: boolean;
  currentUserId?: string | null;
  onViewDetails: (appointment: Appointment) => void;
  onReschedule: (appointment: Appointment) => void;
  onCancel: (appointment: Appointment) => void;
  onUpdateStatus: (appointment: Appointment, status: AppointmentStatus) => void;
}

export function AppointmentTable({
  appointments,
  isLoading,
  currentUserId,
  onViewDetails,
  onReschedule,
  onCancel,
  onUpdateStatus,
}: AppointmentTableProps) {
  const { user } = useAuthStore();
  const effectiveUserId = currentUserId ?? user?.id;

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

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-muted-foreground">
        <div className="mx-auto size-8 animate-spin rounded-full border-2 border-primary border-t-transparent mb-3" />
        Loading appointments schedule...
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="py-16 text-center text-xs text-muted-foreground">
        <CalendarCheck className="mx-auto size-10 text-muted-foreground/40 mb-3" />
        <p className="font-semibold text-foreground text-sm">
          No appointments found
        </p>
        <p className="mt-1 text-muted-foreground">
          Try adjusting search filters or book a new appointment.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-border/60 bg-muted/40 text-muted-foreground font-semibold">
          <tr>
            <th className="px-4 py-3">Patient</th>
            <th className="px-4 py-3">MRN</th>
            <th className="px-4 py-3">Date & Time</th>
            <th className="px-4 py-3">Facility / Department</th>
            <th className="px-4 py-3">Reason</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {appointments.map((apt) => {
            const patientName =
              `${apt.patient?.firstName ?? ""} ${
                apt.patient?.lastName ?? ""
              }`.trim() || "Unknown Patient";

            const scheduledDate = new Date(apt.scheduledAt);
            const formattedDate = scheduledDate.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            });
            const formattedTime = scheduledDate.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });

            const isAssignedClinician = Boolean(
              effectiveUserId &&
                (apt.clinicianId === effectiveUserId ||
                  apt.clinician?.id === effectiveUserId)
            );
            const clinicianName = apt.clinician
              ? `${apt.clinician.firstName} ${apt.clinician.lastName}`
              : "Assigned Clinician";

            return (
              <tr
                key={apt.id}
                className="hover:bg-muted/30 transition-colors cursor-pointer group"
                onClick={() => onViewDetails(apt)}
              >
                <td className="px-4 py-3.5 font-semibold text-foreground">
                  <div className="flex items-center gap-2">
                    <span className="group-hover:text-primary transition-colors">
                      {patientName}
                    </span>
                    {apt.queueNumber && (
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary font-mono">
                        #{apt.queueNumber}
                      </span>
                    )}
                  </div>
                </td>

                <td className="px-4 py-3.5 text-muted-foreground font-mono">
                  {apt.patient?.medicalRecordNo || "N/A"}
                </td>

                <td className="px-4 py-3.5">
                  <span className="font-semibold text-foreground block">
                    {formattedDate}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                    <Clock className="size-3" />
                    {formattedTime} ({apt.durationMinutes}m)
                  </span>
                </td>

                <td className="px-4 py-3.5">
                  <span className="text-foreground font-medium block truncate max-w-[160px]">
                    {apt.location?.name || "Main Clinic"}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate max-w-[160px] block">
                    {apt.department?.name || "General Outpatient"}
                  </span>
                </td>

                <td className="px-4 py-3.5 text-muted-foreground max-w-[180px] truncate">
                  {apt.reason || "General Consultation"}
                </td>

                <td className="px-4 py-3.5">
                  <Badge
                    variant="outline"
                    className={`font-semibold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-lg ${getStatusBadge(
                      apt.status
                    )}`}
                  >
                    {apt.status}
                  </Badge>
                </td>

                <td
                  className="px-4 py-3.5 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
                      onClick={() => onViewDetails(apt)}
                      title="View Details"
                    >
                      <Eye className="size-3" />
                      View
                    </Button>

                    {/* Front Desk Check In */}
                    {apt.status === "CONFIRMED" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-[11px] gap-1 text-teal-600 hover:bg-teal-500/10 border-teal-500/30 font-medium"
                        onClick={() => onUpdateStatus(apt, "CHECKED_IN")}
                      >
                        <UserCheck className="size-3" />
                        Check In
                      </Button>
                    )}

                    {/* Start Session - Only assigned doctor or nurse */}
                    {apt.status === "CHECKED_IN" && (
                      isAssignedClinician ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-[11px] gap-1 text-amber-600 hover:bg-amber-500/10 border-amber-500/30 font-semibold"
                          onClick={() => onUpdateStatus(apt, "IN_PROGRESS")}
                        >
                          <Activity className="size-3" />
                          Start
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled
                          className="h-7 px-2 text-[11px] gap-1 opacity-50 cursor-not-allowed border-dashed"
                          title={`Only the assigned clinician (${clinicianName}) can start this session`}
                        >
                          <Activity className="size-3" />
                          Start
                        </Button>
                      )
                    )}

                    {/* In Progress Session - Resume or Complete only by assigned doctor or nurse */}
                    {apt.status === "IN_PROGRESS" && (
                      isAssignedClinician ? (
                        <>
                          <Button
                            size="sm"
                            className="h-7 px-2.5 text-[11px] gap-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold shadow-xs"
                            onClick={() => onUpdateStatus(apt, "IN_PROGRESS")}
                            title="Resume Consultation Session"
                          >
                            <Activity className="size-3 animate-pulse" />
                            Resume
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-[11px] gap-1 text-emerald-600 hover:bg-emerald-500/10 border-emerald-500/30 font-semibold"
                            onClick={() => onUpdateStatus(apt, "COMPLETED")}
                            title="Complete Consultation Session"
                          >
                            <CheckCircle2 className="size-3" />
                            Complete
                          </Button>
                        </>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-[10px] text-amber-700 dark:text-amber-300 border-amber-500/30 bg-amber-500/10 font-medium"
                          title={`Session in progress with ${clinicianName}. Only the assigned clinician can resume or complete.`}
                        >
                          In Session ({apt.clinician?.firstName || "Clinician"})
                        </Badge>
                      )
                    )}

                    {/* Front Desk Reschedule & Cancel */}
                    {apt.status !== "COMPLETED" &&
                      apt.status !== "CANCELLED" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-[11px] gap-1"
                            onClick={() => onReschedule(apt)}
                            title="Reschedule"
                          >
                            <RotateCcw className="size-3" />
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-[11px] gap-1 border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
                            onClick={() => onCancel(apt)}
                            title="Cancel"
                          >
                            <XCircle className="size-3" />
                          </Button>
                        </>
                      )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
