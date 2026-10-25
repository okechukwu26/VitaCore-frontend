"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useClockInForShiftMutation,
  useClockOutOfShiftMutation,
  useEndAttendanceBreakMutation,
  useReopenAttendanceMutation,
  useStartAttendanceBreakMutation,
} from "@/hooks/mutation/attendance";
import {
  useActiveAttendanceQuery,
  useAttendancesQuery,
} from "@/hooks/query/attendance";
import { useMyShiftsQuery } from "@/hooks/query/shift";
import type { ShiftAttendance } from "@/lib/api/attendance";
import type { StaffShift } from "@/lib/api/shift";
import { useAuthStore } from "@/stores/auth-store";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Coffee,
  Edit3,
  FilePlus,
  FileText,
  LogIn,
  LogOut,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  TimerReset,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EodReportModal } from "../eod/EodReportModal";

const CLOCK_IN_EARLY_MINUTES = 5;

function localDate(value = new Date()) {
  return new Date(value.getTime() - value.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

function formatTime(value: string | Date) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCountdown(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function liveWorkedSeconds(attendance: ShiftAttendance, now: Date) {
  const elapsedSeconds = Math.max(
    0,
    Math.floor(
      (now.getTime() - new Date(attendance.clockInTime).getTime()) / 1_000,
    ),
  );
  const activeBreakSeconds = attendance.breakStartedAt
    ? Math.floor(
      (now.getTime() - new Date(attendance.breakStartedAt).getTime()) / 1_000,
    )
    : 0;
  const totalBreakSeconds =
    attendance.totalBreakSeconds != null
      ? attendance.totalBreakSeconds
      : (attendance.totalBreakMinutes || 0) * 60;
  return Math.max(0, elapsedSeconds - totalBreakSeconds - activeBreakSeconds);
}

function liveBreakSeconds(attendance: ShiftAttendance, now: Date) {
  if (!attendance.breakStartedAt) return 0;
  return Math.max(
    0,
    Math.floor(
      (now.getTime() - new Date(attendance.breakStartedAt).getTime()) / 1_000,
    ),
  );
}

function formatDurationHMS(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours) return `${hours}h ${minutes}m ${seconds}s`;
  if (minutes) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

function getShiftWindow(shift: StaffShift, now: Date) {
  const start = new Date(shift.startsAt);
  const end = new Date(shift.endsAt);
  const opensAt = new Date(start.getTime() - CLOCK_IN_EARLY_MINUTES * 60_000);
  return {
    start,
    end,
    opensAt,
    canClockIn: now >= opensAt && now <= end,
    millisecondsUntilOpen: Math.max(0, opensAt.getTime() - now.getTime()),
  };
}

export function ShiftAttendanceView() {
  const userId = useAuthStore((state) => state.user?.id);
  const [now, setNow] = useState(() => new Date());
  const [section, setSection] = useState<"clock-in" | "clock-out">("clock-in");
  const [completedAttendance, setCompletedAttendance] =
    useState<ShiftAttendance | null>(null);
  const [showClockOutModal, setShowClockOutModal] = useState(false);
  const [isEodModalOpen, setIsEodModalOpen] = useState(false);
  const [selectedEodAttendance, setSelectedEodAttendance] =
    useState<ShiftAttendance | null>(null);

  const todayStr = useMemo(() => localDate(), []);
  const myShiftsFilter = useMemo(
    () => ({ startDate: todayStr, endDate: todayStr }),
    [todayStr],
  );
  const todayFilter = useMemo(
    () =>
      userId
        ? { userId, startDate: todayStr, endDate: todayStr }
        : undefined,
    [userId, todayStr],
  );

  const { data: activeAttendance, isLoading } = useActiveAttendanceQuery();
  const { data: myShifts = [] } = useMyShiftsQuery(myShiftsFilter);
  const { data: todayAttendanceData } = useAttendancesQuery(todayFilter);
  const todayAttendance = todayAttendanceData?.items || [];

  const clockIn = useClockInForShiftMutation();
  const clockOut = useClockOutOfShiftMutation();
  const reopenAttendance = useReopenAttendanceMutation();
  const startBreak = useStartAttendanceBreakMutation();
  const endBreak = useEndAttendanceBreakMutation();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  // Determine current scheduled shift
  const targetShift = useMemo(() => {
    const available = myShifts.filter(
      (shift) =>
        ["SCHEDULED", "CONFIRMED"].includes(shift.status) &&
        new Date(shift.endsAt) >= now,
    );
    return [...available].sort((a, b) => {
      const aWindow = getShiftWindow(a, now);
      const bWindow = getShiftWindow(b, now);
      return (
        Number(!aWindow.canClockIn) - Number(!bWindow.canClockIn) ||
        aWindow.start.getTime() - bWindow.start.getTime()
      );
    })[0];
  }, [myShifts, now]);

  const shiftWindow = targetShift ? getShiftWindow(targetShift, now) : null;
  const displayedSection = activeAttendance ? "clock-out" : section;

  // Break detection (support both breakStartedAt and status === 'ON_BREAK')
  const isOnBreak =
    activeAttendance?.status === "ON_BREAK" ||
    Boolean(activeAttendance?.breakStartedAt);

  // Latest completed attendance
  const currentAttendance = useMemo(() => {
    if (completedAttendance) {
      const liveMatch = todayAttendance.find(
        (item) => item.id === completedAttendance.id,
      );
      return liveMatch || completedAttendance;
    }
    return (
      todayAttendance.find((item) => Boolean(item.clockOutTime)) || null
    );
  }, [completedAttendance, todayAttendance]);

  // Accidental clockout detection:
  // User recently clocked out today, but the shift end time has not passed yet,
  // or they clocked out less than 45 mins ago without supervisor review.
  const accidentalClockoutCandidate = useMemo(() => {
    if (activeAttendance) return null; // Already active

    const recentClockedOut = todayAttendance.find(
      (item) =>
        Boolean(item.clockOutTime) &&
        item.status === "CLOCKED_OUT" &&
        (!item.eodReport || item.eodReport.reviewStatus !== "APPROVED"),
    );

    if (!recentClockedOut) return null;

    // Check if shift end time has not yet arrived
    if (recentClockedOut.shiftEndsAt) {
      const endsAt = new Date(recentClockedOut.shiftEndsAt);
      if (now < endsAt) {
        return recentClockedOut;
      }
    }

    // Or if clocked out in the last 45 minutes
    if (recentClockedOut.clockOutTime) {
      const clockOutDate = new Date(recentClockedOut.clockOutTime);
      const diffMinutes = (now.getTime() - clockOutDate.getTime()) / (1000 * 60);
      if (diffMinutes < 45) {
        return recentClockedOut;
      }
    }

    return null;
  }, [activeAttendance, todayAttendance, now]);

  async function handleClockIn() {
    if (!targetShift || !shiftWindow?.canClockIn) return;

    setCompletedAttendance(null);

    if (
      accidentalClockoutCandidate &&
      accidentalClockoutCandidate.shiftId === targetShift.id
    ) {
      await handleReopenAttendance(accidentalClockoutCandidate.id);
      setSection("clock-out");
      return;
    }

    await clockIn.mutateAsync({ shiftId: targetShift.id });
    setSection("clock-out");
  }

  async function handleClockOut() {
    if (!activeAttendance) return;
    const result = await clockOut.mutateAsync({
      attendanceId: activeAttendance.id,
    });
    setCompletedAttendance(result);
    setSection("clock-out");
    setShowClockOutModal(false);
  }

  async function handleBreakToggle() {
    if (!activeAttendance) return;
    if (isOnBreak) {
      await endBreak.mutateAsync(activeAttendance.id);
    } else {
      await startBreak.mutateAsync({ attendanceId: activeAttendance.id });
    }
  }

  async function handleReopenAttendance(attendanceId: string) {
    await reopenAttendance.mutateAsync(attendanceId);
    setCompletedAttendance(null);
    setSection("clock-out");
  }

  function handleOpenEodModal(att: ShiftAttendance) {
    setSelectedEodAttendance(att);
    setIsEodModalOpen(true);
  }

  const attendanceLabel =
    targetShift?.shiftTemplateName ||
    targetShift?.shiftType ||
    "Clinical Duty Session";

  // Calculate workflow step
  const currentStep: number = activeAttendance
    ? 3 // Working / On Break
    : currentAttendance && !currentAttendance.eodReport
      ? 5 // EOD Handover
      : targetShift && shiftWindow?.canClockIn
        ? 2 // Ready to clock in
        : completedAttendance
          ? 4 // Clocked out
          : 1; // Roster duty

  return (
    <div className="space-y-6">
      {/* Visual Workflow Steps Guide */}
      <Card className="border-border/70 bg-gradient-to-r from-card via-background to-card shadow-xs overflow-hidden">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                Clinical Shift & Attendance Workflow
              </span>
            </div>
            <span className="text-xs text-muted-foreground hidden sm:inline">
              Step-by-step handover and timesheet lifecycle
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-xs">
            {/* Step 1 */}
            <div
              className={`flex items-center gap-2 rounded-xl p-2.5 border transition-all ${currentStep === 1
                ? "border-primary bg-primary/10 text-primary font-semibold shadow-xs"
                : "border-border/50 bg-muted/30 text-muted-foreground"
                }`}
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${currentStep === 1
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
                  }`}
              >
                1
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">1. Shift Roster</p>
                <p className="text-[10px] text-muted-foreground truncate">
                  Assigned duty
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div
              className={`flex items-center gap-2 rounded-xl p-2.5 border transition-all ${currentStep === 2
                ? "border-primary bg-primary/10 text-primary font-semibold shadow-xs"
                : "border-border/50 bg-muted/30 text-muted-foreground"
                }`}
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${currentStep === 2
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
                  }`}
              >
                2
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">2. Clock In</p>
                <p className="text-[10px] text-muted-foreground truncate">
                  -5m before start
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div
              className={`flex items-center gap-2 rounded-xl p-2.5 border transition-all ${currentStep === 3
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold shadow-xs"
                : "border-border/50 bg-muted/30 text-muted-foreground"
                }`}
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${currentStep === 3
                  ? "bg-emerald-600 text-white"
                  : "bg-muted text-muted-foreground"
                  }`}
              >
                3
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">3. Shift & Break</p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {isOnBreak ? "On Break (Paused)" : "Live active duty"}
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div
              className={`flex items-center gap-2 rounded-xl p-2.5 border transition-all ${currentStep === 4
                ? "border-primary bg-primary/10 text-primary font-semibold shadow-xs"
                : "border-border/50 bg-muted/30 text-muted-foreground"
                }`}
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${currentStep === 4
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
                  }`}
              >
                4
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">4. Clock Out</p>
                <p className="text-[10px] text-muted-foreground truncate">
                  End of shift
                </p>
              </div>
            </div>

            {/* Step 5 */}
            <div
              className={`flex items-center gap-2 rounded-xl p-2.5 border transition-all ${currentStep === 5
                ? "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold shadow-xs"
                : "border-border/50 bg-muted/30 text-muted-foreground"
                }`}
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${currentStep === 5
                  ? "bg-amber-500 text-white"
                  : "bg-muted text-muted-foreground"
                  }`}
              >
                5
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">5. EOD Handover</p>
                <p className="text-[10px] text-muted-foreground truncate">
                  Clinical handover
                </p>
              </div>
            </div>

            {/* Step 6 */}
            <div className="flex items-center gap-2 rounded-xl p-2.5 border border-border/50 bg-muted/30 text-muted-foreground">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground text-[11px] font-bold">
                6
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">6. Timesheet</p>
                <p className="text-[10px] text-muted-foreground truncate">
                  Period clearance
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Accidental Clock-out Recovery Alert */}
      {accidentalClockoutCandidate && (
        <Card className="border-amber-500/40 bg-amber-500/10 shadow-xs">
          <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-amber-500/20 p-2.5 text-amber-600 dark:text-amber-400 shrink-0">
                <RotateCcw className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-amber-900 dark:text-amber-200">
                  Clocked out early by mistake?
                </h4>
                <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                  You clocked out of{" "}
                  <strong>
                    {accidentalClockoutCandidate.shiftTemplateName ||
                      accidentalClockoutCandidate.shiftType ||
                      "your shift"}
                  </strong>{" "}
                  at {formatTime(accidentalClockoutCandidate.clockOutTime!)}.
                  {accidentalClockoutCandidate.shiftEndsAt && (
                    <>
                      {" "}
                      Scheduled shift end time:{" "}
                      <strong>
                        {formatTime(accidentalClockoutCandidate.shiftEndsAt)}
                      </strong>
                      .
                    </>
                  )}{" "}
                  You can resume your active session seamlessly with all worked time intact.
                </p>
              </div>
            </div>

            <Button
              onClick={() =>
                handleReopenAttendance(accidentalClockoutCandidate.id)
              }
              disabled={reopenAttendance.isPending}
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold shrink-0 gap-1.5 shadow-sm"
            >
              <RotateCcw className="h-4 w-4" />
              {reopenAttendance.isPending ? "Resuming…" : "Resume Shift Session"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Main Dual-Column Panel */}
      <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        {/* Navigation / Duty station */}
        <aside className="rounded-xl border border-border/70 bg-card p-3 shadow-xs lg:self-start">
          <div className="border-b border-border/70 px-2 pb-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Duty Station
            </p>
            <p className="mt-1 text-sm font-semibold">Attendance Centre</p>
          </div>
          <nav className="mt-3 space-y-1" aria-label="Attendance sections">
            <button
              onClick={() => setSection("clock-in")}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${displayedSection === "clock-in"
                ? "bg-primary text-primary-foreground shadow-sm font-medium"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              <LogIn className="h-4 w-4" />
              Clock in
            </button>
            <button
              onClick={() => setSection("clock-out")}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${displayedSection === "clock-out"
                ? "bg-primary text-primary-foreground shadow-sm font-medium"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              <LogOut className="h-4 w-4" />
              Clock out & EOD
            </button>
          </nav>
          <div className="mt-4 rounded-lg bg-muted/70 p-3 text-xs text-muted-foreground">
            <TimerReset className="mb-2 h-4 w-4 text-primary" />
            Clock-in opens 5 minutes before scheduled start. Breaks and duties
            are computed to the second.
          </div>
        </aside>

        {/* Action Main Area */}
        <main className="min-w-0">
          {displayedSection === "clock-in" ? (
            <Card className="overflow-hidden border-border/70 shadow-sm">
              <div className="h-1.5 bg-primary" />
              <CardHeader className="pb-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                    <LogIn className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>Clock In for Duty</CardTitle>
                    <CardDescription className="mt-1">
                      Your scheduled attendance appears here when its clock-in
                      window is open.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <p className="py-8 text-sm text-muted-foreground">
                    Checking your attendance status…
                  </p>
                ) : activeAttendance ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
                    <div className="flex gap-3">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <p className="font-semibold text-emerald-900 dark:text-emerald-200">
                          You are currently clocked in
                        </p>
                        <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">
                          Started at {formatTime(activeAttendance.clockInTime)}.
                          {isOnBreak && " (Shift currently paused on break)."}
                        </p>
                      </div>
                    </div>
                    <Button
                      className="mt-4 gap-1.5 font-medium"
                      onClick={() => setSection("clock-out")}
                    >
                      <span>Manage Live Shift & Clock Out</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                ) : !targetShift || !shiftWindow ? (
                  <div className="rounded-xl border border-dashed p-8 text-center">
                    <ClipboardCheck className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-3 font-medium">
                      No attendance due right now
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Your next assigned shift will appear here when it is
                      within its clock-in window.
                    </p>
                  </div>
                ) : (
                  <div
                    className={`rounded-xl border p-5 ${shiftWindow.canClockIn
                      ? "border-primary/30 bg-primary/5"
                      : "border-border bg-muted/30"
                      }`}
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                          {shiftWindow.canClockIn
                            ? "Attendance Ready"
                            : "Next Scheduled Shift"}
                        </p>
                        <h3 className="mt-1 text-xl font-semibold">
                          {attendanceLabel}
                        </h3>
                        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Clock3 className="h-4 w-4" />
                          {formatTime(targetShift.startsAt)} –{" "}
                          {formatTime(targetShift.endsAt)} ·{" "}
                          <MapPin className="h-3.5 w-3.5 inline ml-1" />
                          {targetShift.departmentName ||
                            targetShift.locationName ||
                            targetShift.wardOrLocation ||
                            "Facility Duty"}
                        </p>
                      </div>
                      <Button
                        size="lg"
                        onClick={handleClockIn}
                        disabled={!shiftWindow.canClockIn || clockIn.isPending}
                        className="font-semibold"
                      >
                        {clockIn.isPending ? (
                          "Clocking in…"
                        ) : shiftWindow.canClockIn ? (
                          <>
                            <LogIn className="mr-2 h-4 w-4" />
                            {accidentalClockoutCandidate &&
                            accidentalClockoutCandidate.shiftId === targetShift.id
                              ? "Resume Shift Session"
                              : "Clock in now"}
                          </>
                        ) : (
                          <span className="font-mono tabular-nums">
                            Opens in{" "}
                            {formatCountdown(
                              shiftWindow.millisecondsUntilOpen,
                            )}
                          </span>
                        )}
                      </Button>
                    </div>
                    <p className="mt-4 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                      Clock-in opens at{" "}
                      {formatTime(shiftWindow.opensAt.toISOString())} (5 mins
                      prior to scheduled start).
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="overflow-hidden border-border/70 shadow-sm">
              <div className="h-1.5 bg-emerald-500" />
              <CardHeader className="pb-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-emerald-500/10 p-2.5 text-emerald-600">
                    <LogOut className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>Active Duty & Attendance Centre</CardTitle>
                    <CardDescription className="mt-1">
                      Manage breaks, record worked seconds, clock out, and
                      launch clinical handover reports.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Active Live Attendance Card */}
                {activeAttendance ? (
                  <div
                    className={`rounded-xl border p-5 transition-all ${isOnBreak
                      ? "border-amber-400 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/30"
                      : "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30"
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="outline"
                        className={`text-xs font-bold uppercase tracking-wider ${isOnBreak
                          ? "bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40"
                          : "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/40"
                          }`}
                      >
                        {isOnBreak ? "On Break (Timer Paused)" : "Live Duty Active"}
                      </Badge>

                      <span className="text-xs text-muted-foreground">
                        Clocked in at {formatTime(activeAttendance.clockInTime)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="font-semibold text-lg text-foreground">
                          {activeAttendance.shiftTemplateName ||
                            activeAttendance.shiftType ||
                            "Clinical Duty Session"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {activeAttendance.departmentName &&
                            `${activeAttendance.departmentName} • `}
                          {activeAttendance.locationName || "Main Facility"}
                        </p>

                        {/* Live Timers */}
                        <div className="mt-3 flex items-baseline gap-4">
                          <div>
                            <p className="text-3xl font-bold tabular-nums text-foreground">
                              {formatDurationHMS(
                                liveWorkedSeconds(activeAttendance, now),
                              )}
                            </p>
                            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                              Net Worked Time
                            </p>
                          </div>

                          {isOnBreak && (
                            <div className="border-l border-amber-300 dark:border-amber-800 pl-4">
                              <p className="text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
                                {formatDurationHMS(
                                  liveBreakSeconds(activeAttendance, now),
                                )}
                              </p>
                              <p className="text-[11px] font-medium uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-1">
                                <Coffee className="h-3 w-3" />
                                Current Break
                              </p>
                            </div>
                          )}
                        </div>

                        {!isOnBreak && (
                          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Coffee className="h-3.5 w-3.5 text-amber-600" />
                            <span>
                              {activeAttendance.totalBreakSeconds != null
                                ? `${formatDurationHMS(activeAttendance.totalBreakSeconds)} total breaks recorded`
                                : `${activeAttendance.totalBreakMinutes || 0}m total breaks`}
                            </span>
                          </p>
                        )}
                      </div>

                      {/* Action Buttons: Break & Clock Out */}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant={isOnBreak ? "default" : "outline"}
                          onClick={handleBreakToggle}
                          disabled={
                            startBreak.isPending || endBreak.isPending
                          }
                          className={`font-semibold shadow-xs ${isOnBreak
                            ? "bg-amber-600 hover:bg-amber-700 text-white"
                            : "border-border hover:bg-muted"
                            }`}
                        >
                          {startBreak.isPending || endBreak.isPending ? (
                            "Updating break…"
                          ) : isOnBreak ? (
                            <>
                              <Play className="mr-2 h-4 w-4 fill-current" />
                              Resume Shift
                            </>
                          ) : (
                            <>
                              <Pause className="mr-2 h-4 w-4" />
                              Start Break
                            </>
                          )}
                        </Button>

                        <Button
                          onClick={() => setShowClockOutModal(true)}
                          disabled={isOnBreak || clockOut.isPending}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
                        >
                          {clockOut.isPending ? (
                            "Clocking out…"
                          ) : (
                            <>
                              <LogOut className="mr-2 h-4 w-4" />
                              Clock Out
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {isOnBreak && (
                      <p className="mt-3 text-xs text-amber-800 dark:text-amber-300 font-medium">
                        * You are currently on break. Click "Resume Shift" when
                        returning to duty before you can clock out.
                      </p>
                    )}
                  </div>
                ) : currentAttendance ? (
                  /* Completed Attendance Card with EOD Modal Button & Resumption */
                  <div className="space-y-4">
                    <div className="rounded-xl border border-border/80 bg-card p-5 shadow-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="rounded-lg bg-muted p-2 text-muted-foreground">
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-base text-foreground">
                              {currentAttendance.shiftTemplateName ||
                                currentAttendance.shiftType ||
                                "Completed Shift Session"}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              {currentAttendance.departmentName &&
                                `${currentAttendance.departmentName} • `}
                              {currentAttendance.locationName || "Main Facility"}
                            </p>
                          </div>
                        </div>

                        <Badge
                          variant="outline"
                          className="bg-muted text-muted-foreground self-start sm:self-auto text-xs"
                        >
                          CLOCKED OUT
                        </Badge>
                      </div>

                      {/* Timestamps & Totals */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 text-xs">
                        <div className="rounded-lg border bg-muted/20 p-2.5">
                          <p className="text-muted-foreground text-[10px] font-semibold uppercase">
                            Clock In
                          </p>
                          <p className="text-sm font-semibold mt-0.5">
                            {formatTime(currentAttendance.clockInTime)}
                          </p>
                        </div>
                        <div className="rounded-lg border bg-muted/20 p-2.5">
                          <p className="text-muted-foreground text-[10px] font-semibold uppercase">
                            Clock Out
                          </p>
                          <p className="text-sm font-semibold mt-0.5">
                            {formatTime(currentAttendance.clockOutTime!)}
                          </p>
                        </div>
                        <div className="rounded-lg border bg-muted/20 p-2.5">
                          <p className="text-muted-foreground text-[10px] font-semibold uppercase">
                            Worked Total
                          </p>
                          <p className="text-sm font-semibold mt-0.5 text-primary">
                            {currentAttendance.totalSeconds != null
                              ? formatDurationHMS(currentAttendance.totalSeconds)
                              : `${currentAttendance.totalMinutes || 0}m`}
                          </p>
                        </div>
                        <div className="rounded-lg border bg-muted/20 p-2.5">
                          <p className="text-muted-foreground text-[10px] font-semibold uppercase">
                            Breaks Total
                          </p>
                          <p className="text-sm font-semibold mt-0.5 text-muted-foreground">
                            {currentAttendance.totalBreakSeconds != null
                              ? formatDurationHMS(currentAttendance.totalBreakSeconds)
                              : `${currentAttendance.totalBreakMinutes || 0}m`}
                          </p>
                        </div>
                      </div>

                      {/* EOD Status & Action Bar */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-border/60">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                          <div className="text-xs">
                            {currentAttendance.eodReport ? (
                              <span className="text-muted-foreground">
                                Handover:{" "}
                                <strong className="text-foreground">
                                  {currentAttendance.eodReport.reviewStatus === "APPROVED"
                                    ? "Approved by Supervisor"
                                    : currentAttendance.eodReport.reviewStatus === "CHANGES_REQUESTED"
                                      ? "Changes Requested"
                                      : "Submitted (Pending Review)"}
                                </strong>
                              </span>
                            ) : (
                              <span className="text-amber-700 dark:text-amber-400 font-medium">
                                Handover report not yet submitted for this attendance.
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {/* Accidental Clock-out Resumption */}
                          {accidentalClockoutCandidate?.id === currentAttendance.id && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleReopenAttendance(currentAttendance.id)}
                              disabled={reopenAttendance.isPending}
                              className="font-semibold gap-1.5 border-amber-500/50 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              {reopenAttendance.isPending ? "Resuming…" : "Resume Shift"}
                            </Button>
                          )}

                          {/* EOD Create / Edit Button */}
                          {currentAttendance.eodReport ? (
                            currentAttendance.eodReport.reviewStatus !== "APPROVED" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenEodModal(currentAttendance)}
                                className="font-semibold gap-1.5"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                Edit EOD Handover
                              </Button>
                            )
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => handleOpenEodModal(currentAttendance)}
                              className="font-semibold gap-1.5 bg-primary text-primary-foreground"
                            >
                              <FilePlus className="h-3.5 w-3.5" />
                              Create EOD Handover
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                    <ClipboardCheck className="mx-auto h-8 w-8 text-muted-foreground/60" />
                    <p className="mt-3 font-medium text-foreground">
                      No active duty session
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Clock in to an assigned shift to track live hours, breaks, and complete your clinical handover.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </main>
      </div>

      {/* Reusable EOD Report Modal */}
      {selectedEodAttendance && (
        <EodReportModal
          open={isEodModalOpen}
          onOpenChange={(open) => {
            setIsEodModalOpen(open);
            if (!open) setSelectedEodAttendance(null);
          }}
          attendanceId={selectedEodAttendance.id}
          attendanceDate={selectedEodAttendance.shiftDate}
          shiftLabel={
            selectedEodAttendance.shiftTemplateName ||
            selectedEodAttendance.shiftType ||
            "Shift Attendance"
          }
          clockInTime={selectedEodAttendance.clockInTime}
          clockOutTime={selectedEodAttendance.clockOutTime}
          existingReport={selectedEodAttendance.eodReport}
          onSuccess={() => {
            setCompletedAttendance(null);
          }}
        />
      )}

      {/* Clock Out Confirmation Modal */}
      <AlertDialog
        open={showClockOutModal}
        onOpenChange={setShowClockOutModal}
      >
        <AlertDialogContent className="sm:max-w-[440px]">
          <AlertDialogHeader className="text-center sm:text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <LogOut className="h-6 w-6" />
            </div>
            <AlertDialogTitle className="text-lg font-bold">
              Are you sure you want to clock out?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground mt-1">
              This will conclude your active duty session for this shift. If you clock out by mistake while your shift is still ongoing, you can clock back in at any time to resume and continue your session.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 sm:justify-center gap-2">
            <AlertDialogCancel disabled={clockOut.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async (e) => {
                e.preventDefault();
                await handleClockOut();
              }}
              disabled={clockOut.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
            >
              {clockOut.isPending ? "Clocking out…" : "Yes, Clock Out"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

