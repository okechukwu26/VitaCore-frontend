// components/rota/use-shift-scheduling.ts
import type {
  CreateShiftPayload,
  ShiftTemplate,
  StaffShift,
} from "@/lib/api/rota";
import { useMemo, useState } from "react";

export function useShiftScheduling(
  shiftTemplates: ShiftTemplate[],
  shifts: StaffShift[],
) {
  const [shiftForm, setShiftForm] = useState<CreateShiftPayload>({
    shiftTemplateId: null,
    userId: "",
    role: "Clinical Staff",
    locationId: undefined,
    departmentId: undefined,
    shiftType: "MORNING",
    shiftDate: new Date().toISOString().slice(0, 10),
    startTime: "07:00",
    endTime: "15:00",
    wardOrLocation: "General Ward",
    notes: "",
  });

  const selectedTemplate = useMemo(() => {
    if (!shiftForm.shiftTemplateId) return null;
    return (
      shiftTemplates.find((t) => t.id === shiftForm.shiftTemplateId) || null
    );
  }, [shiftForm.shiftTemplateId, shiftTemplates]);

  const calculatedDatetime = useMemo(() => {
    const startTime = selectedTemplate?.startTime || shiftForm.startTime;
    const endTime = selectedTemplate?.endTime || shiftForm.endTime;

    if (!shiftForm.shiftDate || !startTime || !endTime) return null;

    try {
      const [year, month, day] = shiftForm.shiftDate
        .split("-")
        .map((n) => parseInt(n, 10));
      const [startH, startM] = startTime.split(":").map((n) => parseInt(n, 10));
      const [endH, endM] = endTime.split(":").map((n) => parseInt(n, 10));

      const startsAt = new Date(
        Date.UTC(year, (month || 1) - 1, day, startH, startM, 0),
      );
      const endsAt = new Date(
        Date.UTC(year, (month || 1) - 1, day, endH, endM, 0),
      );

      const isOvernight = endsAt.getTime() <= startsAt.getTime();
      if (isOvernight) endsAt.setUTCDate(endsAt.getUTCDate() + 1);

      const diffMs = endsAt.getTime() - startsAt.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

      return {
        startTime,
        endTime,
        startsAt,
        endsAt,
        isOvernight,
        durationFormatted: `${diffHours}h ${diffMins > 0 ? `${diffMins}m` : ""}`,
      };
    } catch {
      return null;
    }
  }, [
    shiftForm.shiftDate,
    shiftForm.startTime,
    shiftForm.endTime,
    selectedTemplate,
  ]);

  const potentialOverlapWarning = useMemo(() => {
    if (!shiftForm.userId || !calculatedDatetime) return null;

    const { startsAt, endsAt } = calculatedDatetime;

    const collision = shifts.find((s) => {
      if (s.userId !== shiftForm.userId || s.status === "CANCELLED")
        return false;
      const exStart = new Date(s.startsAt);
      const exEnd = new Date(s.endsAt);
      return (
        startsAt.getTime() < exEnd.getTime() &&
        endsAt.getTime() > exStart.getTime()
      );
    });

    if (collision) {
      const cDate = String(collision.shiftDate || "").slice(0, 10);
      return `Conflict detected: ${collision.staffName || "Staff"} already has a scheduled ${collision.shiftTemplateName || collision.shiftType} shift on ${cDate} (${collision.startTime} - ${collision.endTime}). Assigning this shift will cause an overlap error.`;
    }
    return null;
  }, [shiftForm.userId, calculatedDatetime, shifts]);

  return {
    shiftForm,
    setShiftForm,
    selectedTemplate,
    calculatedDatetime,
    potentialOverlapWarning,
  };
}
