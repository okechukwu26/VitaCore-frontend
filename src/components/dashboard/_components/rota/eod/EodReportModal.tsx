// components/rota/EodReportModal.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateEodReportMutation,
  useUpdateEodReportMutation,
} from "@/hooks/mutation/eod";
import { useActiveRotaStaffQuery } from "@/hooks/query/rota";
import { useCanSubmitEodQuery } from "@/hooks/query/eod";
import type { ShiftEodReport } from "@/lib/api/eod";
import {
  AlertTriangle,
  FileCheck2,
  FileText,
  ShieldAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface EodReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attendanceId?: string;
  attendanceDate?: string;
  shiftLabel?: string;
  clockInTime?: string | null;
  clockOutTime?: string | null;
  existingReport?: ShiftEodReport | null;
  onSuccess?: () => void;
}

export function EodReportModal({
  open,
  onOpenChange,
  attendanceId,
  attendanceDate,
  shiftLabel,
  clockInTime,
  clockOutTime,
  existingReport,
  onSuccess,
}: EodReportModalProps) {
  const isEditing = Boolean(existingReport);

  const [form, setForm] = useState({
    summary: "",
    dutiesCompleted: "",
    patientsAttendedCount: "0",
    patientHighlights: "",
    equipmentOrSupplyIssues: "",
    pendingTasks: "",
    handoverNotes: "",
    handoverToUserId: "",
  });

  const { data: staffList = [] } = useActiveRotaStaffQuery();
  const createMutation = useCreateEodReportMutation();
  const updateMutation = useUpdateEodReportMutation();

  const { data: canSubmitCheck, isLoading: isCheckingEligibility } =
    useCanSubmitEodQuery(
      attendanceDate ? attendanceDate.slice(0, 10) : undefined,
      { enabled: open && !isEditing },
    );

  const cannotSubmit =
    !isEditing && Boolean(canSubmitCheck && !canSubmitCheck.canSubmit);

  useEffect(() => {
    if (existingReport) {
      setForm({
        summary: existingReport.summary || "",
        dutiesCompleted: existingReport.dutiesCompleted || "",
        patientsAttendedCount: String(
          existingReport.patientsAttendedCount ?? 0,
        ),
        patientHighlights: existingReport.patientHighlights || "",
        equipmentOrSupplyIssues:
          existingReport.equipmentOrSupplyIssues || "",
        pendingTasks: existingReport.pendingTasks || "",
        handoverNotes: existingReport.handoverNotes || "",
        handoverToUserId: existingReport.handoverToUserId || "",
      });
    } else {
      setForm({
        summary: "",
        dutiesCompleted: "",
        patientsAttendedCount: "0",
        patientHighlights: "",
        equipmentOrSupplyIssues: "",
        pendingTasks: "",
        handoverNotes: "",
        handoverToUserId: "",
      });
    }
  }, [existingReport, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.summary.trim()) {
      toast.error("Please provide a summary of shift activities before submitting.");
      return;
    }

    try {
      if (isEditing && existingReport) {
        await updateMutation.mutateAsync({
          id: existingReport.id,
          payload: {
            summary: form.summary.trim(),
            dutiesCompleted: form.dutiesCompleted || undefined,
            patientsAttendedCount:
              Number(form.patientsAttendedCount) || 0,
            patientHighlights: form.patientHighlights || undefined,
            equipmentOrSupplyIssues:
              form.equipmentOrSupplyIssues || undefined,
            pendingTasks: form.pendingTasks || undefined,
            handoverNotes: form.handoverNotes || undefined,
            handoverToUserId: form.handoverToUserId || undefined,
          },
        });
      } else {
        await createMutation.mutateAsync({
          attendanceId: attendanceId || null,
          reportDate: attendanceDate ? attendanceDate.slice(0, 10) : undefined,
          summary: form.summary.trim(),
          dutiesCompleted: form.dutiesCompleted || undefined,
          patientsAttendedCount: Number(form.patientsAttendedCount) || 0,
          patientHighlights: form.patientHighlights || undefined,
          equipmentOrSupplyIssues: form.equipmentOrSupplyIssues || undefined,
          pendingTasks: form.pendingTasks || undefined,
          handoverNotes: form.handoverNotes || undefined,
          handoverToUserId: form.handoverToUserId || undefined,
        });
      }

      onOpenChange(false);
      onSuccess?.();
    } catch {
      // Toast handled by mutation
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <div className="flex items-center justify-between gap-2">
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <span>
                  {isEditing
                    ? "Edit End-of-Day Handover Report"
                    : "Create End-of-Day (EOD) Handover"}
                </span>
              </DialogTitle>
              {existingReport && (
                <Badge
                  variant="outline"
                  className={
                    existingReport.reviewStatus === "CHANGES_REQUESTED"
                      ? "bg-amber-500/10 text-amber-700 border-amber-500/30"
                      : "bg-blue-500/10 text-blue-700 border-blue-500/30"
                  }
                >
                  {existingReport.reviewStatus === "CHANGES_REQUESTED"
                    ? "Changes Requested"
                    : "Pending Supervisor Review"}
                </Badge>
              )}
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              {shiftLabel ? (
                <>
                  Handover report for <strong>{shiftLabel}</strong>
                  {attendanceDate && ` on ${attendanceDate}`}
                  {clockInTime && clockOutTime && (
                    <>
                      {" "}
                      ({new Date(clockInTime).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      –{" "}
                      {new Date(clockOutTime).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      )
                    </>
                  )}
                </>
              ) : (
                "Document clinical handovers, procedures, and incoming notes for supervisory review."
              )}
            </DialogDescription>
          </DialogHeader>

          {/* Eligibility Guard Alert Banner */}
          {cannotSubmit && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-900 dark:text-rose-200">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Cannot Submit End of Day Report</p>
                  <p className="opacity-95">{canSubmitCheck?.reason}</p>
                  <p className="text-[11px] opacity-80 pt-0.5">
                    End of Day handovers can only be submitted once per day, after clocking out and completing all scheduled duties.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Supervisor Feedback Banner if changes requested */}
          {existingReport?.supervisorFeedback && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Supervisor Feedback:</p>
                  <p className="mt-0.5">{existingReport.supervisorFeedback}</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4 pt-1">
            {/* Summary */}
            <div className="space-y-1.5">
              <Label htmlFor="eod-summary" className="text-xs font-semibold">
                Shift Summary & Clinical Highlights{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="eod-summary"
                required
                rows={3}
                placeholder="Summarise key events, critical patient care, procedures performed, emergencies, or ward status…"
                value={form.summary}
                onChange={(e) =>
                  setForm({ ...form, summary: e.target.value })
                }
              />
            </div>

            {/* Duties & Patients Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="eod-duties" className="text-xs font-semibold">
                  Key Duties & Procedures Completed
                </Label>
                <Textarea
                  id="eod-duties"
                  rows={3}
                  placeholder="e.g., Ward rounds completed, 4 IV canulations, 2 surgical preps…"
                  value={form.dutiesCompleted}
                  onChange={(e) =>
                    setForm({ ...form, dutiesCompleted: e.target.value })
                  }
                />
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="eod-patients" className="text-xs font-semibold">
                    Patients Attended / Cared For
                  </Label>
                  <Input
                    id="eod-patients"
                    type="number"
                    min="0"
                    value={form.patientsAttendedCount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        patientsAttendedCount: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="eod-handover-staff" className="text-xs font-semibold">
                    Handover Given To (Incoming Staff)
                  </Label>
                  <select
                    id="eod-handover-staff"
                    value={form.handoverToUserId}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        handoverToUserId: e.target.value,
                      })
                    }
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">-- Select Incoming Colleague --</option>
                    {staffList.map((s) => {
                      const isDoctor =
                        /doctor|physician|surgeon|consultant|specialist/i.test(
                          `${s.role} ${s.jobTitle || ""} ${s.specialty || ""}`,
                        );
                      const fullName = `${s.firstName} ${s.lastName}`.trim();
                      const displayName =
                        isDoctor && !fullName.toLowerCase().startsWith("dr")
                          ? `Dr. ${fullName}`
                          : fullName;
                      return (
                        <option key={s.userId} value={s.userId}>
                          {displayName} ({s.role || "Clinical Staff"}
                          {s.departmentName ? ` • ${s.departmentName}` : ""})
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
            </div>

            {/* Patient Highlights & Equipment Issues */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="eod-highlights" className="text-xs font-semibold">
                  Patient Highlights / Critical Observations
                </Label>
                <Textarea
                  id="eod-highlights"
                  rows={2}
                  placeholder="e.g. Bed 4 stable post-op, Bed 8 BP spiked at 14:00…"
                  value={form.patientHighlights}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      patientHighlights: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="eod-equipment" className="text-xs font-semibold">
                  Equipment or Supply Deficiencies
                </Label>
                <Textarea
                  id="eod-equipment"
                  rows={2}
                  placeholder="e.g. Infusion pump in Ward B needs calibration, low on 18G needles…"
                  value={form.equipmentOrSupplyIssues}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      equipmentOrSupplyIssues: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            {/* Handover & Pending Tasks */}
            <div className="space-y-1.5">
              <Label htmlFor="eod-handover-notes" className="text-xs font-semibold">
                Pending Tasks & Instructions for Next Shift
              </Label>
              <Textarea
                id="eod-handover-notes"
                rows={2}
                placeholder="Specific instructions, pending blood tests, medication renewals, or dietary plans…"
                value={form.handoverNotes}
                onChange={(e) =>
                  setForm({ ...form, handoverNotes: e.target.value })
                }
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-between items-center gap-2 pt-3 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              size="sm"
              disabled={
                isPending ||
                !form.summary.trim() ||
                cannotSubmit ||
                isCheckingEligibility
              }
              className="font-semibold gap-1.5"
            >
              <FileCheck2 className="h-4 w-4" />
              {isPending
                ? "Saving report…"
                : isEditing
                  ? "Update Handover Report"
                  : cannotSubmit
                    ? "Submission Locked"
                    : "Submit EOD Handover"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
