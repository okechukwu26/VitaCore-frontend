"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ClipboardCheck, Clock3, FileText, LogIn, LogOut, Pause, Play, TimerReset } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuthStore } from "@/stores/auth-store";
import { useActiveAttendanceQuery, useAttendancesQuery, useMyShiftsQuery } from "@/hooks/query/rota";
import { useClockInForShiftMutation, useClockOutOfShiftMutation, useCreateEodReportMutation, useEndAttendanceBreakMutation, useStartAttendanceBreakMutation } from "@/hooks/mutation/rota";
import type { ShiftAttendance, StaffShift } from "@/lib/api/rota";

const CLOCK_IN_EARLY_MINUTES = 5;

function localDate(value = new Date()) {
  return new Date(value.getTime() - value.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

function formatCountdown(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function liveWorkedMinutes(attendance: ShiftAttendance, now: Date) {
  const elapsed = Math.max(0, Math.floor((now.getTime() - new Date(attendance.clockInTime).getTime()) / 60_000));
  const activeBreak = attendance.breakStartedAt ? Math.floor((now.getTime() - new Date(attendance.breakStartedAt).getTime()) / 60_000) : 0;
  return Math.max(0, elapsed - (attendance.totalBreakMinutes || 0) - activeBreak);
}

function getShiftWindow(shift: StaffShift, now: Date) {
  const start = new Date(shift.startsAt);
  const end = new Date(shift.endsAt);
  const opensAt = new Date(start.getTime() - CLOCK_IN_EARLY_MINUTES * 60_000);
  return {
    start, end, opensAt,
    canClockIn: now >= opensAt && now <= end,
    millisecondsUntilOpen: Math.max(0, opensAt.getTime() - now.getTime()),
  };
}

export function ShiftAttendanceView() {
  const userId = useAuthStore((state) => state.user?.id);
  const [now, setNow] = useState(() => new Date());
  const [section, setSection] = useState<"clock-in" | "clock-out">("clock-in");
  const [completedAttendance, setCompletedAttendance] = useState<ShiftAttendance | null>(null);
  const [form, setForm] = useState({ summary: "", dutiesCompleted: "", patientsAttendedCount: "0", pendingTasks: "", handoverNotes: "" });
  const { data: activeAttendance, isLoading } = useActiveAttendanceQuery();
  const { data: myShifts = [] } = useMyShiftsQuery({ startDate: localDate(), endDate: localDate() });
  const { data: todayAttendance = [] } = useAttendancesQuery(userId ? { userId, startDate: localDate(), endDate: localDate() } : undefined);
  const clockIn = useClockInForShiftMutation();
  const clockOut = useClockOutOfShiftMutation();
  const submitEod = useCreateEodReportMutation();
  const startBreak = useStartAttendanceBreakMutation();
  const endBreak = useEndAttendanceBreakMutation();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const targetShift = useMemo(() => {
    const available = myShifts.filter(
      (shift) => ["SCHEDULED", "CONFIRMED"].includes(shift.status) && new Date(shift.endsAt) >= now,
    );
    return [...available].sort((a, b) => {
      const aWindow = getShiftWindow(a, now);
      const bWindow = getShiftWindow(b, now);
      return Number(!aWindow.canClockIn) - Number(!bWindow.canClockIn) || aWindow.start.getTime() - bWindow.start.getTime();
    })[0];
  }, [myShifts, now]);

  const shiftWindow = targetShift ? getShiftWindow(targetShift, now) : null;
  const displayedSection = activeAttendance ? "clock-out" : section;
  const currentAttendance = completedAttendance || todayAttendance.find((item) => !item.eodReport && Boolean(item.clockOutTime));
  const canSubmitEod = Boolean(currentAttendance && !currentAttendance.eodReport);

  async function handleClockIn() {
    if (!targetShift || !shiftWindow?.canClockIn) return;
    await clockIn.mutateAsync({ shiftId: targetShift.id });
    setSection("clock-out");
  }

  async function handleClockOut() {
    if (!activeAttendance) return;
    setCompletedAttendance(await clockOut.mutateAsync({ attendanceId: activeAttendance.id }));
  }

  async function handleBreak() {
    if (!activeAttendance) return;
    if (activeAttendance.breakStartedAt) await endBreak.mutateAsync(activeAttendance.id);
    else await startBreak.mutateAsync({ attendanceId: activeAttendance.id });
  }

  async function handleSubmitEod(event: React.FormEvent) {
    event.preventDefault();
    if (!currentAttendance || !form.summary.trim()) return;
    await submitEod.mutateAsync({
      attendanceId: currentAttendance.id, summary: form.summary.trim(),
      dutiesCompleted: form.dutiesCompleted || undefined,
      patientsAttendedCount: Number(form.patientsAttendedCount) || 0,
      pendingTasks: form.pendingTasks || undefined, handoverNotes: form.handoverNotes || undefined,
    });
    setCompletedAttendance(null);
    setForm({ summary: "", dutiesCompleted: "", patientsAttendedCount: "0", pendingTasks: "", handoverNotes: "" });
  }

  const attendanceLabel = targetShift?.shiftTemplateName || targetShift?.shiftType || "Duty attendance";

  return <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
    <aside className="rounded-xl border border-border/70 bg-card p-3 shadow-xs lg:self-start">
      <div className="border-b border-border/70 px-2 pb-3"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Duty station</p><p className="mt-1 text-sm font-semibold">Attendance centre</p></div>
      <nav className="mt-3 space-y-1" aria-label="Attendance sections">
        <button onClick={() => setSection("clock-in")} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${displayedSection === "clock-in" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><LogIn className="h-4 w-4" />Clock in</button>
        <button onClick={() => setSection("clock-out")} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${displayedSection === "clock-out" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><LogOut className="h-4 w-4" />Clock out & EOD</button>
      </nav>
      <div className="mt-4 rounded-lg bg-muted/70 p-3 text-xs text-muted-foreground"><TimerReset className="mb-2 h-4 w-4 text-primary" />Clock-in opens five minutes before a scheduled shift begins.</div>
    </aside>

    <main className="min-w-0">
      {displayedSection === "clock-in" ? <Card className="overflow-hidden border-border/70 shadow-sm">
        <div className="h-1.5 bg-primary" />
        <CardHeader className="pb-4"><div className="flex items-start gap-3"><div className="rounded-lg bg-primary/10 p-2.5 text-primary"><LogIn className="h-5 w-5" /></div><div><CardTitle>Clock in for duty</CardTitle><CardDescription className="mt-1">Your scheduled attendance appears here when its clock-in window is due.</CardDescription></div></div></CardHeader>
        <CardContent>
          {isLoading ? <p className="py-8 text-sm text-muted-foreground">Checking your attendance status…</p> : activeAttendance ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30"><div className="flex gap-3"><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /><div><p className="font-semibold text-emerald-900 dark:text-emerald-200">You are already clocked in</p><p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">Started at {formatTime(activeAttendance.clockInTime)}. Use Clock out & EOD when your duty ends.</p></div></div><Button className="mt-4" onClick={() => setSection("clock-out")}>Go to clock out</Button></div> : !targetShift || !shiftWindow ? <div className="rounded-xl border border-dashed p-8 text-center"><ClipboardCheck className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-medium">No attendance due right now</p><p className="mt-1 text-sm text-muted-foreground">Your next assigned duty will appear here when it is within its clock-in window.</p></div> : <div className={`rounded-xl border p-5 ${shiftWindow.canClockIn ? "border-primary/30 bg-primary/5" : "border-border bg-muted/30"}`}><div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-primary">{shiftWindow.canClockIn ? "Attendance due" : "Next attendance"}</p><h3 className="mt-1 text-xl font-semibold">{attendanceLabel}</h3><p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><Clock3 className="h-4 w-4" />{formatTime(targetShift.startsAt)} – {formatTime(targetShift.endsAt)} · {targetShift.departmentName || targetShift.locationName || targetShift.wardOrLocation || "Facility duty"}</p></div><Button size="lg" onClick={handleClockIn} disabled={!shiftWindow.canClockIn || clockIn.isPending}>{clockIn.isPending ? "Clocking in…" : shiftWindow.canClockIn ? <><LogIn className="mr-2 h-4 w-4" />Clock in now</> : <span className="font-mono tabular-nums">Opens in {formatCountdown(shiftWindow.millisecondsUntilOpen)}</span>}</Button></div><p className="mt-4 border-t border-border/70 pt-3 text-xs text-muted-foreground">Clock-in is available from {formatTime(shiftWindow.opensAt.toISOString())}, five minutes before your {formatTime(targetShift.startsAt)} start.</p></div>}
        </CardContent>
      </Card> : <Card className="overflow-hidden border-border/70 shadow-sm">
        <div className="h-1.5 bg-emerald-500" />
        <CardHeader className="pb-4"><div className="flex items-start gap-3"><div className="rounded-lg bg-emerald-500/10 p-2.5 text-emerald-600"><LogOut className="h-5 w-5" /></div><div><CardTitle>Clock out & end-of-duty handover</CardTitle><CardDescription className="mt-1">Clock out first, then record the EOD handover for this attendance session.</CardDescription></div></div></CardHeader>
        <CardContent className="space-y-5">
          {activeAttendance ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30"><p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">{activeAttendance.breakStartedAt ? "On break" : "Live duty"}</p><div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-semibold">{activeAttendance.shiftTemplateName || activeAttendance.shiftType || "Duty session"}</p><p className="mt-1 text-sm text-muted-foreground">Clocked in at {formatTime(activeAttendance.clockInTime)}</p><p className="mt-3 text-3xl font-semibold tabular-nums text-foreground">{formatDuration(liveWorkedMinutes(activeAttendance, now))}<span className="ml-2 text-sm font-medium text-muted-foreground">worked</span></p><p className="mt-1 text-xs text-muted-foreground">{activeAttendance.breakStartedAt ? "Break timer is running" : `${activeAttendance.totalBreakMinutes || 0}m total break time`}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={handleBreak} disabled={startBreak.isPending || endBreak.isPending}>{activeAttendance.breakStartedAt ? <><Play className="mr-2 h-4 w-4" />Resume shift</> : <><Pause className="mr-2 h-4 w-4" />Start break</>}</Button><Button onClick={handleClockOut} disabled={Boolean(activeAttendance.breakStartedAt) || clockOut.isPending}>{clockOut.isPending ? "Clocking out…" : <><LogOut className="mr-2 h-4 w-4" />Clock out</>}</Button></div></div></div> : <div className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">No active duty session. Clock in to an attendance that is due before attempting to clock out.</div>}
          {canSubmitEod ? <form onSubmit={handleSubmitEod} className="rounded-xl border border-border/70 p-5"><div className="mb-5 flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /><div><h3 className="font-semibold">End-of-duty handover</h3><p className="text-sm text-muted-foreground">Complete the handover for {currentAttendance?.shiftTemplateName || currentAttendance?.shiftType || "this duty session"}.</p></div></div><div className="space-y-4"><div className="space-y-2"><Label htmlFor="summary">Duty summary</Label><Textarea id="summary" required placeholder="Summarise the shift, patient care, and key outcomes…" value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} /></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="duties">Duties completed</Label><Textarea id="duties" value={form.dutiesCompleted} onChange={(event) => setForm({ ...form, dutiesCompleted: event.target.value })} /></div><div className="space-y-2"><Label htmlFor="patients">Patients attended</Label><Input id="patients" min="0" type="number" value={form.patientsAttendedCount} onChange={(event) => setForm({ ...form, patientsAttendedCount: event.target.value })} /></div></div><div className="space-y-2"><Label htmlFor="handover">Pending tasks & handover notes</Label><Textarea id="handover" placeholder="Note follow-up actions and anything the incoming team should know…" value={form.handoverNotes} onChange={(event) => setForm({ ...form, handoverNotes: event.target.value })} /></div><div className="flex justify-end"><Button type="submit" disabled={submitEod.isPending}>{submitEod.isPending ? "Submitting…" : "Submit EOD handover"}</Button></div></div></form> : !activeAttendance && <div className="rounded-xl bg-muted/50 p-5 text-sm text-muted-foreground">Once you clock out, the EOD handover form will appear here. Each handover is attached to its own attendance session.</div>}
        </CardContent>
      </Card>}
    </main>
  </div>;
}
