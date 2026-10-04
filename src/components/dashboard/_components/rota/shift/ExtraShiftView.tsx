"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useClaimOpenShiftMutation, useRequestExtraShiftMutation } from "@/hooks/mutation/rota";
import { useOpenShiftsQuery, useShiftTemplatesQuery } from "@/hooks/query/rota";
import type { ExtraShiftPayload, ShiftType } from "@/lib/api/rota";
import { CalendarPlus, Plus } from "lucide-react";
import { useState } from "react";

const today = () => new Date().toISOString().slice(0, 10);

export function ExtraShiftView() {
  const { data: openShifts = [] } = useOpenShiftsQuery({ startDate: today() });
  const { data: templates = [] } = useShiftTemplatesQuery({ isActive: true });
  const claim = useClaimOpenShiftMutation();
  const request = useRequestExtraShiftMutation();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ExtraShiftPayload>({ shiftDate: today(), shiftType: "MORNING", notes: "" });

  const selectedTemplate = templates.find((template) => template.id === form.shiftTemplateId);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    await request.mutateAsync({
      ...form,
      shiftType: selectedTemplate?.shiftType ?? form.shiftType,
      startTime: selectedTemplate?.startTime ?? form.startTime,
      endTime: selectedTemplate?.endTime ?? form.endTime,
      departmentId: selectedTemplate?.departmentId ?? form.departmentId,
      locationId: selectedTemplate?.locationId ?? form.locationId,
    });
    setOpen(false);
    setForm({ shiftDate: today(), shiftType: "MORNING", notes: "" });
  }

  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2 text-base"><CalendarPlus className="h-5 w-5 text-primary" /> Extra shifts</CardTitle>
          <CardDescription>Claim an available duty slot or add a non-overlapping extra shift.</CardDescription>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="mr-1.5 h-4 w-4" /> Add extra shift</Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {openShifts.length === 0 ? <p className="text-sm text-muted-foreground">No open shifts are currently available.</p> : openShifts.map((shift) => (
          <div key={shift.id} className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm"><p className="font-medium">{shift.shiftTemplateName || shift.shiftType} · {shift.shiftDate.slice(0, 10)}</p><p className="text-muted-foreground">{shift.startTime}–{shift.endTime} · {shift.departmentName || shift.locationName || shift.wardOrLocation || "Facility duty"}</p></div>
            <Button size="sm" variant="outline" disabled={claim.isPending} onClick={() => claim.mutate(shift.id)}>Claim shift</Button>
          </div>
        ))}
      </CardContent>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form className="space-y-4" onSubmit={submit}>
            <DialogHeader><DialogTitle>Add an extra shift</DialogTitle></DialogHeader>
            <div className="space-y-2"><Label>Shift definition</Label><Select value={form.shiftTemplateId ?? "custom"} onValueChange={(value) => setForm({ ...form, shiftTemplateId: value === "custom" ? undefined : value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="custom">Custom shift</SelectItem>{templates.map((template) => <SelectItem key={template.id} value={template.id}>{template.name} ({template.startTime}–{template.endTime})</SelectItem>)}</SelectContent></Select></div>
            <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="extra-date">Date</Label><Input id="extra-date" required type="date" value={form.shiftDate} onChange={(event) => setForm({ ...form, shiftDate: event.target.value })} /></div><div className="space-y-2"><Label>Shift type</Label><Select value={selectedTemplate?.shiftType ?? form.shiftType} onValueChange={(value) => setForm({ ...form, shiftType: value as ShiftType })} disabled={Boolean(selectedTemplate)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{(["MORNING", "AFTERNOON", "NIGHT", "ON_CALL"] as const).map((type) => <SelectItem key={type} value={type}>{type.replace("_", " ")}</SelectItem>)}</SelectContent></Select></div></div>
            {!selectedTemplate && <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="extra-start">Start time</Label><Input id="extra-start" type="time" value={form.startTime ?? ""} onChange={(event) => setForm({ ...form, startTime: event.target.value })} /></div><div className="space-y-2"><Label htmlFor="extra-end">End time</Label><Input id="extra-end" type="time" value={form.endTime ?? ""} onChange={(event) => setForm({ ...form, endTime: event.target.value })} /></div></div>}
            <div className="space-y-2"><Label htmlFor="extra-notes">Notes</Label><Textarea id="extra-notes" value={form.notes ?? ""} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></div>
            <DialogFooter><Button type="submit" disabled={request.isPending}>Add extra shift</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
