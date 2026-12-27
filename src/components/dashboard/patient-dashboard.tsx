"use client";

import { useState } from "react";
import {
  Activity,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Heart,
  HeartHandshake,
  KeyRound,
  Microscope,
  Pill,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth-store";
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
  usePatientAppointmentsQuery,
  usePatientLabResultsQuery,
  usePatientPrescriptionsQuery,
  useCancelPatientAppointmentMutation,
  useRequestPatientAppointmentChangeMutation,
  useRespondToPatientAppointmentChangeMutation,
  usePatientBillingSummaryQuery,
  usePatientPortalProfileQuery,
  usePatientPrivacyQuery,
  useSubmitPatientDsrMutation,
} from "@/hooks/query/patient";
import { PortalApi } from "@/lib/api/portal";
import type { PatientAppointment } from "@/lib/api/patient";
const GRACE_MS = 60 * 60 * 1000;
export function PatientDashboardView() {
  const account = useAuthStore((state) => state.account);
  const { data: profile } = usePatientPortalProfileQuery();
  const { data: appointments = [] } = usePatientAppointmentsQuery();
  const { data: prescriptions = [] } = usePatientPrescriptionsQuery();
  const { data: labReports = [] } = usePatientLabResultsQuery();
  const { data: billing } = usePatientBillingSummaryQuery();
  const upcomingAppointments = appointments.filter(
    (appointment) =>
      !["CANCELLED", "COMPLETED", "NO_SHOW"].includes(appointment.status) &&
      new Date(appointment.scheduledAt).getTime() >= Date.now() - GRACE_MS,
  );
  const nextAppointment = upcomingAppointments[0];
  const billingAmount = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: billing?.currency || "NGN",
    maximumFractionDigits: 2,
  }).format((billing?.amountDue || 0) / 100);
  const [appointmentForChange, setAppointmentForChange] =
    useState<PatientAppointment | null>(null);
  const [proposedAt, setProposedAt] = useState("");
  const [changeMessage, setChangeMessage] = useState("");
  const requestChangeMutation = useRequestPatientAppointmentChangeMutation();
  const cancelAppointmentMutation = useCancelPatientAppointmentMutation();
  const respondToChangeMutation =
    useRespondToPatientAppointmentChangeMutation();

  const { data: privacy } = usePatientPrivacyQuery();
  const submitDsrMutation = useSubmitPatientDsrMutation();
  const [dsrModalOpen, setDsrModalOpen] = useState(false);
  const [dsrType, setDsrType] = useState<
    "ACCESS" | "RECTIFICATION" | "RESTRICTION" | "ERASURE"
  >("ACCESS");
  const [dsrDetails, setDsrDetails] = useState("");

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    setSavingPassword(true);
    try {
      await PortalApi.changePassword({
        oldPassword: currentPassword,
        newPassword,
      });
      toast.success("Password updated successfully");
      setPasswordModalOpen(false);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update password",
      );
    } finally {
      setSavingPassword(false);
    }
  }

  function handleDsrSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitDsrMutation.mutate(
      { type: dsrType, details: dsrDetails.trim() || undefined },
      {
        onSuccess: () => {
          setDsrModalOpen(false);
          setDsrDetails("");
        },
      },
    );
  }

  function openChangeRequest(appointment: PatientAppointment) {
    setAppointmentForChange(appointment);
    const date = new Date(appointment.scheduledAt);
    date.setDate(date.getDate() + 1);
    setProposedAt(date.toISOString().slice(0, 16));
    setChangeMessage("");
  }

  function submitChangeRequest(event: React.FormEvent) {
    event.preventDefault();
    if (!appointmentForChange || !proposedAt) return;
    requestChangeMutation.mutate(
      {
        appointmentId: appointmentForChange.id,
        proposedAt: new Date(proposedAt).toISOString(),
        durationMinutes: appointmentForChange.durationMinutes,
        message: changeMessage.trim() || undefined,
      },
      { onSuccess: () => setAppointmentForChange(null) },
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Patient Profile Card & Identification Bar */}
      <div className="rounded-lg border border-success bg-primary p-6 sm:p-8 shadow-lg">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-lg">
              <HeartHandshake className="size-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {profile
                    ? `${profile.firstName} ${profile.lastName}`
                    : "Loading profile…"}
                </h1>
                <Badge className="bg-success-subtle text-success dark:text-success border-success font-bold">
                  {profile?.status || "Patient"}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Medical Record Number:{" "}
                <span className="font-bold text-foreground font-mono">
                  {profile?.medicalRecordNo || "—"}
                </span>
                {account?.email ? <> • Portal ID: {account.email}</> : null}
              </p>
            </div>
          </div>

          {/* Clinical Demographic Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-border bg-background px-3.5 py-2 text-center">
              <p className="text-xs uppercase font-bold text-muted-foreground">
                Blood Group
              </p>
              <p className="text-sm font-semibold text-primary">
                {profile?.bloodGroup || "—"}
              </p>
            </div>

            <div className="rounded-lg border border-border bg-background px-3.5 py-2 text-center">
              <p className="text-xs uppercase font-bold text-muted-foreground">
                Genotype
              </p>
              <p className="text-sm font-semibold text-foreground">
                {profile?.genotype || "—"}
              </p>
            </div>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setPasswordModalOpen(true)}
              className="gap-1.5 bg-background"
            >
              <KeyRound className="size-3.5" />
              Change Password
            </Button>
          </div>
        </div>
      </div>

      {/* 4 Patient Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Next Appointment",
            value: nextAppointment?.date || "No upcoming appointment",
            sub: nextAppointment
              ? `${nextAppointment.doctor} • ${nextAppointment.time}`
              : "Contact your clinic to arrange a visit",
            icon: CalendarDays,
            color: "from-sky-500/20 to-blue-500/10 text-info dark:text-info",
          },
          {
            title: "Active Prescriptions",
            value: `${prescriptions.filter((item) => item.status === "ACTIVE").length} medications`,
            sub: prescriptions.length
              ? "Prescriptions in your record"
              : "No prescriptions on record",
            icon: Pill,
            color:
              "from-emerald-500/20 to-teal-500/10 text-success dark:text-success",
          },
          {
            title: "Diagnostic Reports",
            value: `${labReports.length} available`,
            sub: labReports.length
              ? "Reported laboratory results"
              : "No reported results yet",
            icon: Microscope,
            color:
              "from-violet-500/20 to-purple-500/10 text-info dark:text-info",
          },
          {
            title: "Outstanding Billing",
            value: billingAmount,
            sub: billing?.invoiceCount
              ? `${billing.invoiceCount} unpaid invoice${billing.invoiceCount === 1 ? "" : "s"}`
              : "No outstanding invoices",
            icon: CreditCard,
            color:
              "from-teal-500/20 to-emerald-500/10 text-primary dark:text-primary",
          },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="border-border bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">
                  {m.title}
                </CardTitle>
                <div className="flex size-8 items-center justify-center rounded-md bg-muted">
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-semibold text-foreground truncate">
                  {m.value}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Grid: Appointments & Active Prescriptions */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Appointments */}
        <Card className="border-border bg-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">
                  Scheduled Clinic Consultations
                </CardTitle>
                <CardDescription className="text-xs">
                  Your upcoming doctor encounters and clinical follow-ups
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs">
                {upcomingAppointments.length} Upcoming
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingAppointments.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
                You have no upcoming appointments.
              </p>
            ) : (
              upcomingAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-lg border border-border bg-background p-4 space-y-2 hover:border-primary transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-xs text-foreground">
                        {apt.doctor}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {apt.specialty} • {apt.room}
                      </p>
                    </div>
                    <span className="rounded-md bg-success-subtle px-2 py-0.5 text-xs font-bold text-success dark:text-success">
                      {apt.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                    <span className="flex items-center text-muted-foreground">
                      <Clock className="size-3.5 mr-1 text-primary" />
                      {apt.date} • {apt.time}
                    </span>
                    {!["CANCELLED", "COMPLETED"].includes(apt.status) && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openChangeRequest(apt)}
                          className="font-bold text-primary hover:underline text-xs"
                        >
                          Request new time
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            cancelAppointmentMutation.mutate({
                              appointmentId: apt.id,
                            })
                          }
                          disabled={cancelAppointmentMutation.isPending}
                          className="font-bold text-destructive hover:underline text-xs disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                  {apt.pendingChangeRequest?.proposedBy === "CLINICIAN" && (
                    <div className="rounded-lg border border-warning bg-warning-subtle p-3 text-xs">
                      <p className="font-semibold text-foreground">
                        Your clinician proposed{" "}
                        {new Date(
                          apt.pendingChangeRequest.proposedAt,
                        ).toLocaleString()}
                        .
                      </p>
                      {apt.pendingChangeRequest.message && (
                        <p className="mt-1 text-muted-foreground">
                          {apt.pendingChangeRequest.message}
                        </p>
                      )}
                      <div className="mt-2 flex gap-2">
                        <Button
                          size="sm"
                          className="h-7 text-xs"
                          disabled={respondToChangeMutation.isPending}
                          onClick={() =>
                            respondToChangeMutation.mutate({
                              appointmentId: apt.id,
                              requestId: apt.pendingChangeRequest!.id,
                              accept: true,
                            })
                          }
                        >
                          Accept new time
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          disabled={respondToChangeMutation.isPending}
                          onClick={() =>
                            respondToChangeMutation.mutate({
                              appointmentId: apt.id,
                              requestId: apt.pendingChangeRequest!.id,
                              accept: false,
                            })
                          }
                        >
                          Decline
                        </Button>
                      </div>
                    </div>
                  )}
                  {apt.pendingChangeRequest?.proposedBy === "PATIENT" && (
                    <p className="rounded-lg bg-muted/50 p-2.5 text-xs text-muted-foreground">
                      Your proposed new time is awaiting your clinician&apos;s
                      response.
                    </p>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* My Prescriptions */}
        <Card className="border-border bg-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">
                  My Prescriptions
                </CardTitle>
                <CardDescription className="text-xs">
                  Electronic prescriptions ordered by your attending doctors
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs">
                Pharmacy Linked
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {prescriptions.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
                No prescriptions have been added to your record.
              </p>
            ) : (
              prescriptions.map((rx) => (
                <div
                  key={rx.id}
                  className="rounded-lg border border-border bg-background p-4 space-y-1.5 hover:border-primary transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-xs text-foreground">
                      {rx.name}
                    </p>
                    <span className="rounded-md bg-info-subtle px-2 py-0.5 text-xs font-bold text-info dark:text-info">
                      {rx.status}
                    </span>
                  </div>
                  <p className="text-xs text-primary font-medium">
                    {rx.dosage}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-border text-xs text-muted-foreground">
                    <span>Prescribed by {rx.doctor}</span>
                    <span>Refills: {rx.refills}</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Diagnostic Reports Download Center */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-sm font-bold">
            Laboratory Test Results
          </CardTitle>
          <CardDescription className="text-xs">
            Review laboratory results reported by your care team.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border/40 overflow-hidden rounded-lg border border-border bg-background">
            {labReports.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-foreground">
                No laboratory results are available yet.
              </p>
            ) : (
              labReports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-2 text-xs hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-primary shrink-0">
                      <Microscope className="size-4" />
                    </div>
                    <div>
                      <p className="font-bold text-foreground text-xs">
                        {rep.test}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Ordered by {rep.doctor} • {rep.date}
                      </p>
                      <p className="text-xs text-primary font-medium mt-0.5">
                        {rep.result}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* NDPA Privacy & Data Rights */}
      <Card className="border-border shadow-xs">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-sm font-bold">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Privacy & Data Rights (NDPA)
            </CardTitle>
            <CardDescription className="text-xs">
              View your recorded data consents and submit data access or
              correction requests.
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDsrModalOpen(true)}
          >
            Request Data / Correction
          </Button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Active Consents ({privacy?.consents.length ?? 0})
            </p>
            {(privacy?.consents ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No consent records recorded yet.
              </p>
            ) : (
              privacy?.consents.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-md border border-border p-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-foreground">{c.purpose}</p>
                    <p className="text-muted-foreground">{c.scope}</p>
                  </div>
                  <Badge variant="outline">{c.status}</Badge>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              My Data Requests ({privacy?.requests.length ?? 0})
            </p>
            {(privacy?.requests ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No data subject requests submitted.
              </p>
            ) : (
              privacy?.requests.slice(0, 4).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-md border border-border p-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-foreground">{r.type}</p>
                    <p className="text-muted-foreground">
                      Due {new Date(r.dueAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="outline">{r.status}</Badge>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Change Password Dialog */}
      <Dialog open={passwordModalOpen} onOpenChange={setPasswordModalOpen}>
        <DialogContent className="max-w-md rounded-lg">
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Change Portal Password</DialogTitle>
              <DialogDescription>
                Update your patient portal login password.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="patient-old-pw">Current password</Label>
              <Input
                id="patient-old-pw"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="patient-new-pw">New password</Label>
              <Input
                id="patient-new-pw"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPasswordModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingPassword}>
                {savingPassword ? "Updating..." : "Update password"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Data Subject Request Dialog */}
      <Dialog open={dsrModalOpen} onOpenChange={setDsrModalOpen}>
        <DialogContent className="max-w-md rounded-lg">
          <form onSubmit={handleDsrSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Submit Privacy / Data Request</DialogTitle>
              <DialogDescription>
                Exercise your NDPA rights to access, correct, or restrict your
                personal health data.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="dsr-type">Request type</Label>
              <select
                id="dsr-type"
                value={dsrType}
                onChange={(e) =>
                  setDsrType(
                    e.target.value as
                      | "ACCESS"
                      | "RECTIFICATION"
                      | "RESTRICTION"
                      | "ERASURE",
                  )
                }
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="ACCESS">Access / Export my records</option>
                <option value="RECTIFICATION">Correct my details</option>
                <option value="RESTRICTION">Restrict processing</option>
                <option value="ERASURE">Request erasure</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dsr-details">Details (optional)</Label>
              <Textarea
                id="dsr-details"
                value={dsrDetails}
                onChange={(e) => setDsrDetails(e.target.value)}
                placeholder="Describe what data you would like exported or corrected."
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDsrModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitDsrMutation.isPending}>
                {submitDsrMutation.isPending
                  ? "Submitting..."
                  : "Submit request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(appointmentForChange)}
        onOpenChange={(open) => !open && setAppointmentForChange(null)}
      >
        <DialogContent className="max-w-md rounded-lg">
          <form onSubmit={submitChangeRequest} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Request a different appointment time</DialogTitle>
              <DialogDescription>
                Your clinician will accept or decline this proposed time. Your
                current appointment remains booked until then.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="proposed-at">Preferred date and time</Label>
              <Input
                id="proposed-at"
                type="datetime-local"
                value={proposedAt}
                min={new Date().toISOString().slice(0, 16)}
                onChange={(event) => setProposedAt(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="change-message">Message (optional)</Label>
              <Textarea
                id="change-message"
                value={changeMessage}
                onChange={(event) => setChangeMessage(event.target.value)}
                placeholder="Tell your clinician why this time works better."
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAppointmentForChange(null)}
              >
                Keep current time
              </Button>
              <Button type="submit" disabled={requestChangeMutation.isPending}>
                {requestChangeMutation.isPending ? "Sending…" : "Send request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
