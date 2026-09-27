"use client";

import { useState } from "react";
import { ClipboardCheck, LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuthStore } from "@/stores/auth-store";
import { useActiveAttendanceQuery, useAttendancesQuery, useMyShiftsQuery } from "@/hooks/query/rota";
import { useClockInForShiftMutation, useClockOutOfShiftMutation, useCreateEodReportMutation } from "@/hooks/mutation/rota";
import type { ShiftAttendance } from "@/lib/api/rota";
import { ExtraShiftView } from "./ExtraShiftView";

const today = () => new Date().toISOString().slice(0, 10);

export function ShiftAttendanceView() {
  const userId = useAuthStore((state) => state.user?.id);
  const { data: activeAttendance, isLoading } = useActiveAttendanceQuery();
  const { data: myShifts = [] } = useMyShiftsQuery({ startDate: today(), endDate: today() });
  const { data: todayAttendance = [] } = useAttendancesQuery(
    userId ? { userId, startDate: today(), endDate: today() } : undefined,
  );
  const clockIn = useClockInForShiftMutation();
  const clockOut = useClockOutOfShiftMutation();
  const submitEod = useCreateEodReportMutation();
  const [eodAttendance, setEodAttendance] = useState<ShiftAttendance | null>(null);
  const [form, setForm] = useState({ summary: "", dutiesCompleted: "", patientsAttendedCount: "0", pendingTasks: "", handoverNotes: "" });

  async function handleClockOut() {
    const attendance = await clockOut.mutateAsync({ attendanceId: activeAttendance?.id });
    setEodAttendance(attendance);
  }

  async function handleSubmitEod(event: React.FormEvent) {
    event.preventDefault();
    if (!eodAttendance || !form.summary.trim()) return;
    await submitEod.mutateAsync({
      attendanceId: eodAttendance.id,
      summary: form.summary,
      dutiesCompleted: form.dutiesCompleted || undefined,
      patientsAttendedCount: Number(form.patientsAttendedCount) || 0,
      pendingTasks: form.pendingTasks || undefined,
      handoverNotes: form.handoverNotes || undefined,
    });
    setEodAttendance(null);
    setForm({ summary: "", dutiesCompleted: "", patientsAttendedCount: "0", pendingTasks: "", handoverNotes: "" });
  }

  return (
    <div className="space-y-4">
      <Card className="border-border/60 bg-muted/20 shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2"><ClipboardCheck className="h-5 w-5 text-primary" /> My duty attendance</CardTitle>
          <CardDescription>Every clock-in creates its own attendance session and EOD handover.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            {isLoading ? "Checking your duty session…" : activeAttendance ? (
              <><span className="font-semibold text-emerald-700">Clocked in</span> since {new Date(activeAttendance.clockInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</>
            ) : "Choose one of today’s shifts below to start its attendance session."}
          </div>
          {activeAttendance ? (
            <Button variant="outline" onClick={handleClockOut} disabled={clockOut.isPending}><LogOut className="mr-2 h-4 w-4" /> Clock out</Button>
          ) : null}
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-xs">
        <CardHeader><CardTitle className="text-base">Today&apos;s shifts</CardTitle><CardDescription>Select the shift whose attendance you are starting.</CardDescription></CardHeader>
        <CardContent className="space-y-2">
          {myShifts.length === 0 ? <p className="text-sm text-muted-foreground">No shifts are scheduled for today.</p> : myShifts.map((shift) => {
            const attendance = todayAttendance.find((item) => item.shiftId === shift.id);
            return <div key={shift.id} className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm"><p className="font-medium">{shift.shiftTemplateName || shift.shiftType}</p><p className="text-muted-foreground">{shift.startTime}–{shift.endTime} · {shift.departmentName || shift.locationName || shift.wardOrLocation || "Facility duty"}</p></div>
              {attendance ? <span className="text-xs font-medium text-emerald-700">Attendance started</span> : <Button size="sm" onClick={() => clockIn.mutate({ shiftId: shift.id })} disabled={Boolean(activeAttendance) || !["SCHEDULED", "CONFIRMED"].includes(shift.status) || clockIn.isPending}><LogIn className="mr-1.5 h-4 w-4" /> Clock in</Button>}
            </div>;
          })}
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-xs">
        <CardHeader><CardTitle className="text-base">Today&apos;s attendance</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {todayAttendance.length === 0 ? <p className="text-sm text-muted-foreground">No duty attendance recorded today.</p> : todayAttendance.map((attendance) => (
            <div key={attendance.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
              <div><p className="font-medium">{attendance.shiftTemplateName || attendance.shiftType || "Duty session"}</p><p className="text-muted-foreground">In: {new Date(attendance.clockInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{attendance.clockOutTime ? ` · Out: ${new Date(attendance.clockOutTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : ""}</p></div>
              {!attendance.eodReport && <Button size="sm" variant="outline" onClick={() => setEodAttendance(attendance)}>Set EOD</Button>}
              {attendance.eodReport && <span className="text-xs font-medium text-emerald-700">Handover filed</span>}
            </div>
          ))}
        </CardContent>
      </Card>

      <ExtraShiftView />

      <Dialog open={!!eodAttendance} onOpenChange={(open) => !open && setEodAttendance(null)}>
        <DialogContent className="max-w-lg">
          <form onSubmit={handleSubmitEod} className="space-y-4">
            <DialogHeader><DialogTitle>Shift EOD handover</DialogTitle></DialogHeader>
            <div className="space-y-2"><Label htmlFor="summary">Duty summary</Label><Textarea id="summary" required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="duties">Duties completed</Label><Textarea id="duties" value={form.dutiesCompleted} onChange={(e) => setForm({ ...form, dutiesCompleted: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="patients">Patients attended</Label><Input id="patients" min="0" type="number" value={form.patientsAttendedCount} onChange={(e) => setForm({ ...form, patientsAttendedCount: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="pending">Pending tasks</Label><Textarea id="pending" value={form.pendingTasks} onChange={(e) => setForm({ ...form, pendingTasks: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="handover">Handover notes</Label><Textarea id="handover" value={form.handoverNotes} onChange={(e) => setForm({ ...form, handoverNotes: e.target.value })} /></div>
            <DialogFooter><Button type="submit" disabled={submitEod.isPending}>Submit handover</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
