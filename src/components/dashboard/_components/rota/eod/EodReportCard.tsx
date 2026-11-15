// components/rota/EodReportCard.tsx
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
  useReviewEodReportMutation,
  useUpdateEodReportMutation,
} from "@/hooks/mutation/eod";
import type { ShiftEodReport } from "@/lib/api/eod";
import { useAuthStore } from "@/stores/auth-store";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Coffee,
  Edit3,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import {
  breakMs,
  diffMs,
  fmtDate,
  fmtDuration,
  fmtTime,
  label,
} from "../attendance/attendance-utils";
import { BreakList } from "../attendance/BreakList";

const SEVERITY_TONE: Record<string, string> = {
  LOW: "bg-warning-subtle text-warning dark:bg-warning-subtle dark:text-warning",
  MEDIUM:
    "bg-warning-subtle text-warning dark:bg-warning-subtle dark:text-warning",
  HIGH: "bg-warning-subtle text-warning dark:bg-warning-subtle dark:text-warning",
  CRITICAL: "bg-destructive-subtle text-destructive dark:bg-destructive-subtle dark:text-destructive",
};

const REVIEW_BADGES: Record<string, { label: string; className: string }> = {
  PENDING: {
    label: "Awaiting Review",
    className:
      "bg-warning-subtle text-warning dark:text-warning border-warning",
  },
  CHANGES_REQUESTED: {
    label: "Changes Requested",
    className:
      "bg-destructive-subtle text-destructive dark:text-destructive border-destructive",
  },
  APPROVED: {
    label: "Approved",
    className:
      "bg-success-subtle text-success dark:text-success border-success",
  },
};

const fullName = (p?: { firstName: string; lastName: string } | null) =>
  p ? `${p.firstName} ${p.lastName}`.trim() : null;

const Stat = ({ title, value }: { title: string; value: string }) => (
  <div className="rounded-lg border bg-background px-2.5 py-1.5">
    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {title}
    </p>
    <p className="text-sm font-semibold text-foreground">{value}</p>
  </div>
);

const Field = ({ title, value }: { title: string; value?: string | null }) =>
  value ? (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <p className="mt-0.5 whitespace-pre-wrap text-xs leading-5 text-foreground">
        {value}
      </p>
    </div>
  ) : null;

export function EodReportCard({
  report: r,
  showAuthor = false,
}: {
  report: ShiftEodReport;
  showAuthor?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [reviewDecision, setReviewDecision] = useState<
    "APPROVED" | "CHANGES_REQUESTED"
  >("APPROVED");
  const [supervisorFeedback, setSupervisorFeedback] = useState("");

  // Edit form state
  const [editForm, setEditForm] = useState({
    summary: r.summary || "",
    dutiesCompleted: r.dutiesCompleted || "",
    patientsAttendedCount: String(r.patientsAttendedCount ?? 0),
    pendingTasks: r.pendingTasks || "",
    handoverNotes: r.handoverNotes || "",
  });

  const currentUser = useAuthStore((s) => s.user);
  const isAuthor = currentUser?.id === r.userId;
  const canEdit =
    isAuthor &&
    (r.reviewStatus === "PENDING" || r.reviewStatus === "CHANGES_REQUESTED");

  const reviewMutation = useReviewEodReportMutation();
  const updateMutation = useUpdateEodReportMutation();

  const onDutyMs = diffMs(r.clockOutTime, r.clockInTime);
  const shiftType = label(r.shift?.shiftType ?? r.shiftType);
  const handoverTo = fullName(r.handoverTo);
  const reviewer = r.reviewedByName || null;
  const breaks = r.attendance?.breaks ?? [];
  const totalBreakSeconds = r.attendance?.totalBreakSeconds ?? 0;
  const breakTotalMs = breaks.length
    ? breaks.reduce((sum, b) => sum + breakMs(b), 0)
    : totalBreakSeconds * 1000;
  const hasBreaks = breaks.length > 0 || totalBreakSeconds > 0;
  const incidents = r.incidents || [];

  const badgeConfig = REVIEW_BADGES[r.reviewStatus] || REVIEW_BADGES.PENDING;

  async function handleReviewSubmit() {
    await reviewMutation.mutateAsync({
      id: r.id,
      status: reviewDecision,
      supervisorFeedback: supervisorFeedback.trim() || undefined,
    });
    setIsReviewModalOpen(false);
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    await updateMutation.mutateAsync({
      id: r.id,
      payload: {
        summary: editForm.summary.trim(),
        dutiesCompleted: editForm.dutiesCompleted.trim() || undefined,
        patientsAttendedCount: Number(editForm.patientsAttendedCount) || 0,
        pendingTasks: editForm.pendingTasks.trim() || undefined,
        handoverNotes: editForm.handoverNotes.trim() || undefined,
      },
    });
    setIsEditModalOpen(false);
  }

  const hasDetails =
    !!r.dutiesCompleted ||
    !!r.patientHighlights ||
    !!r.equipmentOrSupplyIssues ||
    !!r.pendingTasks ||
    !!r.handoverNotes ||
    !!handoverTo ||
    incidents.length > 0 ||
    !!r.supervisorFeedback ||
    !!r.reviewedAt ||
    breaks.length > 0;

  console.log(r.reviewStatus);

  return (
    <article className="overflow-hidden rounded-lg border border-border bg-card shadow-xs transition-all hover:border-border">
      <div className="space-y-3 p-3 sm:p-4">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            {showAuthor && (
              <p className="truncate text-sm font-semibold text-foreground">
                {r.authorName || "Staff member"}
                {r.authorEmail && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {r.authorEmail}
                  </span>
                )}
              </p>
            )}
            <p
              className={
                showAuthor
                  ? "text-xs text-muted-foreground"
                  : "font-semibold text-foreground"
              }
            >
              {shiftType || "Duty handover"} shift
              {r.shift?.role && (
                <span className="text-muted-foreground"> · {r.shift.role}</span>
              )}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Duty date {fmtDate(r.shiftDate)}
              {r.createdAt && (
                <>
                  {" "}
                  · submitted {fmtDate(r.createdAt)}, {fmtTime(r.createdAt)}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {incidents.map((inc, i) => (
              <span
                key={inc.id || i}
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  SEVERITY_TONE[inc.severity] ??
                  "bg-muted text-muted-foreground"
                }`}
              >
                Incident · {label(inc.severity)}
              </span>
            ))}
            <Badge
              variant="outline"
              className={`px-2 py-0.5 text-xs font-bold ${badgeConfig.className}`}
            >
              {badgeConfig.label}
            </Badge>

            {/* Action Buttons */}
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                className="h-7 gap-1 px-2 text-xs"
                onClick={() => setIsEditModalOpen(true)}
              >
                <Edit3 className="h-3 w-3" />
                Edit / Correct
              </Button>
            )}

            {showAuthor && r.reviewStatus !== "APPROVED" && (
              <Button
                variant="default"
                size="sm"
                className="h-7 gap-1 px-2.5 text-xs"
                onClick={() => {
                  setReviewDecision(
                    r.reviewStatus === "CHANGES_REQUESTED"
                      ? "CHANGES_REQUESTED"
                      : "APPROVED",
                  );
                  setSupervisorFeedback(r.supervisorFeedback || "");
                  setIsReviewModalOpen(true);
                }}
              >
                <ShieldCheck className="h-3 w-3" />
                Review EOD
              </Button>
            )}
          </div>
        </div>

        {/* Location & Department */}
        {(r.locationName || r.departmentName || r.shift?.wardOrLocation) && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {r.locationName && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {r.locationName}
              </span>
            )}
            {r.departmentName && (
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                {r.departmentName}
              </span>
            )}
            {r.shift?.wardOrLocation && (
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {r.shift.wardOrLocation}
              </span>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
          <Stat title="Patients" value={String(r.patientsAttendedCount ?? 0)} />
          <Stat
            title="Scheduled"
            value={
              r.shift
                ? `${fmtTime(r.shift.startsAt)} – ${fmtTime(r.shift.endsAt)}`
                : "—"
            }
          />
          <Stat
            title="Clocked"
            value={
              r.clockInTime
                ? `${fmtTime(r.clockInTime)} – ${fmtTime(r.clockOutTime)}`
                : "—"
            }
          />
          <Stat title="On duty" value={fmtDuration(onDutyMs)} />
          <Stat
            title={`Breaks${breaks.length ? ` (${breaks.length})` : ""}`}
            value={hasBreaks ? fmtDuration(breakTotalMs) : "None"}
          />
        </div>

        {/* Summary */}
        <Field title="Summary" value={r.summary} />

        {/* Supervisor Feedback Banner if changes requested */}
        {r.supervisorFeedback && (
          <div
            className={`rounded-lg border p-3 ${
              r.reviewStatus === "CHANGES_REQUESTED"
                ? "border-destructive bg-destructive-subtle text-destructive dark:border-destructive dark:bg-destructive-subtle dark:text-destructive"
                : "border-border bg-muted/30"
            }`}
          >
            <p className="flex items-center gap-1.5 text-xs font-semibold">
              <MessageSquare className="h-3.5 w-3.5" />
              Supervisor Feedback {reviewer ? `(by ${reviewer})` : ""}
            </p>
            <p className="mt-1 text-xs whitespace-pre-wrap leading-relaxed">
              {r.supervisorFeedback}
            </p>
          </div>
        )}
      </div>

      {hasDetails && (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex w-full items-center justify-between gap-2 border-t bg-muted/20 px-3 py-2 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
          >
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {r.pendingTasks && (
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" />
                  Pending tasks
                </span>
              )}
              {r.reviewStatus === "APPROVED" && (
                <span className="inline-flex items-center gap-1 text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approved by {reviewer || "Supervisor"}
                </span>
              )}
              {breaks.length > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Coffee className="h-3.5 w-3.5" />
                  {breaks.length} {breaks.length === 1 ? "break" : "breaks"}
                </span>
              )}
              <span>{open ? "Hide full report" : "View full report"}</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>

          {open && (
            <div className="space-y-3 border-t p-3 animate-in fade-in slide-in-from-top-1 sm:p-4">
              {breaks.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Breaks
                  </p>
                  <BreakList breaks={breaks} />
                </div>
              )}
              <Field title="Duties completed" value={r.dutiesCompleted} />
              <Field title="Patient highlights" value={r.patientHighlights} />
              <Field
                title="Equipment / supply issues"
                value={r.equipmentOrSupplyIssues}
              />
              <Field title="Pending tasks" value={r.pendingTasks} />

              {(r.handoverNotes || handoverTo) && (
                <div className="space-y-2 rounded-lg border bg-background p-3">
                  <p className="text-xs font-semibold">Handover</p>
                  <Field title="Handed over to" value={handoverTo} />
                  <Field title="Notes" value={r.handoverNotes} />
                </div>
              )}

              {incidents.length > 0 && (
                <div className="space-y-2 rounded-lg border border-destructive bg-destructive-subtle p-3 dark:border-destructive dark:bg-destructive-subtle">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-destructive dark:text-destructive">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Incidents Logged ({incidents.length})
                  </p>
                  {incidents.map((inc, i) => (
                    <div
                      key={inc.id || i}
                      className="rounded-md border border-destructive bg-background/80 p-2.5 text-xs"
                    >
                      <p className="font-semibold text-destructive dark:text-destructive">
                        Severity: {label(inc.severity)}
                      </p>
                      <Field title="Description" value={inc.description} />
                      <Field title="Action taken" value={inc.actionTaken} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Supervisor Review Dialog */}
      <Dialog open={isReviewModalOpen} onOpenChange={setIsReviewModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Supervisor Review: EOD Report</DialogTitle>
            <DialogDescription>
              Review the handover report submitted by {r.authorName || "staff"}{" "}
              for duty on {fmtDate(r.shiftDate)}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-lg border bg-muted/30 p-3 text-xs">
              <p className="font-semibold text-foreground">Summary</p>
              <p className="mt-1 text-muted-foreground">{r.summary}</p>
            </div>

            <div className="space-y-2">
              <Label>Review Decision</Label>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant={
                    reviewDecision === "APPROVED" ? "default" : "outline"
                  }
                  className={
                    reviewDecision === "APPROVED"
                      ? "bg-success-subtle text-white hover:bg-success-subtle"
                      : ""
                  }
                  onClick={() => setReviewDecision("APPROVED")}
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Approve Report
                </Button>
                <Button
                  type="button"
                  variant={
                    reviewDecision === "CHANGES_REQUESTED"
                      ? "default"
                      : "outline"
                  }
                  className={
                    reviewDecision === "CHANGES_REQUESTED"
                      ? "bg-destructive-subtle text-white hover:bg-destructive-subtle"
                      : ""
                  }
                  onClick={() => setReviewDecision("CHANGES_REQUESTED")}
                >
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  Request Changes
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supervisorFeedback">
                Supervisor Feedback / Correction Note
              </Label>
              <Textarea
                id="supervisorFeedback"
                placeholder={
                  reviewDecision === "CHANGES_REQUESTED"
                    ? "Explain what corrections or details are needed from the author…"
                    : "Add any approval notes or commendations (optional)…"
                }
                value={supervisorFeedback}
                onChange={(e) => setSupervisorFeedback(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsReviewModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReviewSubmit}
              disabled={reviewMutation.isPending}
            >
              {reviewMutation.isPending ? "Submitting…" : "Confirm Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Author Edit / Correction Dialog */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit & Resubmit EOD Report</DialogTitle>
            <DialogDescription>
              Make required corrections to your handover report and resubmit it
              for supervisor review.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="editSummary">Duty Summary</Label>
              <Textarea
                id="editSummary"
                required
                value={editForm.summary}
                onChange={(e) =>
                  setEditForm({ ...editForm, summary: e.target.value })
                }
                rows={3}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="editDuties">Duties Completed</Label>
                <Textarea
                  id="editDuties"
                  value={editForm.dutiesCompleted}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      dutiesCompleted: e.target.value,
                    })
                  }
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editPatients">Patients Attended</Label>
                <Input
                  id="editPatients"
                  type="number"
                  min="0"
                  value={editForm.patientsAttendedCount}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      patientsAttendedCount: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="editPending">Pending Tasks</Label>
              <Textarea
                id="editPending"
                value={editForm.pendingTasks}
                onChange={(e) =>
                  setEditForm({ ...editForm, pendingTasks: e.target.value })
                }
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editHandover">Handover Notes</Label>
              <Textarea
                id="editHandover"
                value={editForm.handoverNotes}
                onChange={(e) =>
                  setEditForm({ ...editForm, handoverNotes: e.target.value })
                }
                rows={2}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending
                  ? "Resubmitting…"
                  : "Save & Resubmit Report"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </article>
  );
}
