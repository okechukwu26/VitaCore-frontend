"use client";

import { useState, type ReactNode } from "react";
import {
  Activity,
  Calendar,
  FileText,
  FlaskConical,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePatientConsentsQuery } from "@/hooks/query/compliance";
import {
  useCaptureConsentMutation,
  useWithdrawConsentMutation,
} from "@/hooks/mutation/compliance";
import { BreakGlassDialog } from "../compliance/BreakGlassDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { PatientRecord } from "@/lib/api/patient";
import {
  usePatientAppointmentsQuery,
  usePatientLabResultsQuery,
  usePatientPrescriptionsQuery,
} from "@/hooks/query/patient";
import {
  calculateAge,
  getFullName,
  getInitials,
  getLocationLabel,
  getRegisteredByLabel,
  isTransferredOut,
} from "./util";

const TAB_LIST =
  "h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b bg-transparent p-0";
const TAB_TRIGGER =
  "-mb-px h-10 flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-4 text-sm font-medium text-muted-foreground shadow-none hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent";

interface PatientDetailsDialogProps {
  patient: PatientRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (patient: PatientRecord) => void;
  onChangeStatus?: (patient: PatientRecord) => void;
  onDelete?: (patient: PatientRecord) => void;
  onTransfer?: (patient: PatientRecord) => void;
  onInvitePortal?: (patient: PatientRecord) => void;
}

/* ---------- small building blocks ---------- */

const CHIP = "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium";

const STATUS_CHIP: Record<string, { label: string; className: string }> = {
  ACTIVE: { label: "Active", className: "bg-success-subtle text-success" },
  INACTIVE: { label: "Inactive", className: "bg-muted text-muted-foreground" },
  DECEASED: {
    label: "Deceased",
    className: "bg-destructive-subtle text-destructive",
  },
  TRANSFERRED_OUT: {
    label: "Transferred out",
    className: "bg-info-subtle text-info",
  },
};

function StatusChip({ status }: { status?: string | null }) {
  const s = (status && STATUS_CHIP[status]) || {
    label: status ?? "Unknown",
    className: "bg-muted text-muted-foreground",
  };
  return <span className={cn(CHIP, s.className)}>{s.label}</span>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border bg-card">
      <h3 className="border-b px-4 py-3 text-sm font-semibold">{title}</h3>
      <div className="p-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
  mono,
}: {
  label: string;
  children: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "mt-0.5 break-words text-sm font-medium",
          mono && "font-mono",
        )}
      >
        {children || "—"}
      </dd>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  help,
}: {
  icon: typeof Calendar;
  title: string;
  help: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-lg border bg-card px-6 py-10 text-center">
      <div className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-base font-semibold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{help}</p>
    </div>
  );
}

const fmtDate = (d?: string | Date | null) =>
  d ? new Date(d).toLocaleDateString() : "—";

/* ---------- dialog ---------- */

export function PatientDetailsDialog({
  patient,
  open,
  onOpenChange,
  onEdit,
  onChangeStatus,
  onDelete,
  onInvitePortal,
}: PatientDetailsDialogProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [breakGlassOpen, setBreakGlassOpen] = useState(false);
  const [consentPurpose, setConsentPurpose] = useState("");
  const [consentScope, setConsentScope] = useState("");

  const { data: consents = [], refetch: refetchConsents } =
    usePatientConsentsQuery(patient?.id, Boolean(open && patient?.id));
  const captureConsentMutation = useCaptureConsentMutation();
  const withdrawConsentMutation = useWithdrawConsentMutation();

  const { data: appointments = [] } = usePatientAppointmentsQuery(
    patient?.id,
    { enabled: open && !!patient?.id },
  );
  const { data: prescriptions = [] } = usePatientPrescriptionsQuery(
    patient?.id,
    { enabled: open && !!patient?.id },
  );
  const { data: labReports = [] } = usePatientLabResultsQuery(patient?.id, {
    enabled: open && !!patient?.id,
  });

  if (!patient) return null;
  const transferredOut = isTransferredOut(patient);
  const hasActions =
    !transferredOut && Boolean(onEdit || onChangeStatus || onDelete);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden rounded-lg p-0 sm:max-w-4xl">
        {/* Header */}
        <div className="shrink-0 border-b p-5 pr-14 sm:p-6 sm:pr-14">
          <div className="flex items-start gap-4">
            {patient.patientImage ? (
              <img
                src={patient.patientImage}
                alt={`${getFullName(patient)} profile`}
                className="size-14 shrink-0 rounded-md border object-cover"
              />
            ) : (
              <div className="flex size-14 shrink-0 items-center justify-center rounded-md bg-accent text-lg font-semibold text-accent-foreground">
                {getInitials(patient)}
              </div>
            )}

            <div className="min-w-0">
              <DialogTitle className="text-xl font-semibold leading-tight">
                {getFullName(patient)}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Patient record for {getFullName(patient)}
              </DialogDescription>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    CHIP,
                    "bg-muted font-mono text-foreground",
                  )}
                >
                  {patient.medicalRecordNo}
                </span>
                <StatusChip status={patient.status} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {[
                  patient.gender,
                  patient.dateOfBirth
                    ? `${calculateAge(patient.dateOfBirth)} years`
                    : null,
                  patient.maritalStatus,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </div>

          {hasActions && (
            <div className="mt-4 flex flex-wrap gap-2">
              {onEdit && (
                <Button
                  variant="outline"
                  className="h-9"
                  onClick={() => onEdit(patient)}
                >
                  <Pencil className="size-4" aria-hidden="true" />
                  Edit
                </Button>
              )}
              {onChangeStatus && (
                <Button
                  variant="outline"
                  className="h-9"
                  onClick={() => onChangeStatus(patient)}
                >
                  <Activity className="size-4" aria-hidden="true" />
                  Change status
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="ghost"
                  className="h-9 text-destructive hover:bg-destructive-subtle hover:text-destructive"
                  onClick={() => onDelete(patient)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-background p-5 sm:p-6">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex w-full min-w-0 flex-col gap-5"
          >
            <TabsList className={TAB_LIST}>
              <TabsTrigger value="overview" className={TAB_TRIGGER}>
                Overview
              </TabsTrigger>
              <TabsTrigger value="clinical" className={TAB_TRIGGER}>
                Clinical
              </TabsTrigger>
              <TabsTrigger value="appointments" className={`${TAB_TRIGGER} gap-2`}>
                Appointments
                <span className="text-xs tabular-nums text-muted-foreground">
                  {appointments.length}
                </span>
              </TabsTrigger>
              <TabsTrigger value="prescriptions" className={`${TAB_TRIGGER} gap-2`}>
                Rx and labs
                <span className="text-xs tabular-nums text-muted-foreground">
                  {prescriptions.length + labReports.length}
                </span>
              </TabsTrigger>
              <TabsTrigger value="privacy" className={`${TAB_TRIGGER} gap-2`}>
                Privacy &amp; consents
              </TabsTrigger>
            </TabsList>

            {/* Overview */}
            <TabsContent
              value="overview"
              className="w-full min-w-0 flex-none"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Section title="Demographics">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                    <Field label="Full name">{getFullName(patient)}</Field>
                    <Field label="MRN" mono>
                      {patient.medicalRecordNo}
                    </Field>
                    <Field label="Gender">
                      {patient.gender || patient.sex}
                    </Field>
                    <Field label="Date of birth">
                      {fmtDate(patient.dateOfBirth)}
                    </Field>
                    <Field label="Marital status">{patient.maritalStatus}</Field>
                    <Field label="Nationality">{patient.nationality}</Field>
                    <Field label="Language">{patient.language}</Field>
                    <Field label="Religion">{patient.religion}</Field>
                  </dl>
                </Section>

                <Section title="Blood and genetics">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                    <Field label="Blood group">{patient.bloodGroup}</Field>
                    <Field label="Genotype">{patient.genotype}</Field>
                  </dl>
                </Section>

                <Section title="Contact and address">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                    <Field label="Phone">{patient.phone}</Field>
                    <Field label="Email">{patient.email}</Field>
                    <div className="col-span-2">
                      <Field label="Address">
                        {patient.address || getLocationLabel(patient)}
                      </Field>
                    </div>
                    <Field label="City">{patient.city}</Field>
                    <Field label="State / province">
                      {patient.stateProvince}
                    </Field>
                    <Field label="Country">{patient.country}</Field>
                    <Field label="Postal code">{patient.postalCode}</Field>
                  </dl>
                </Section>

                <Section title="Registration and portal">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                    <Field label="Registered by">
                      {getRegisteredByLabel(patient)}
                    </Field>
                    <Field label="Home facility">
                      {patient.primaryLocation?.name}
                    </Field>
                    <div className="col-span-2">
                      <Field label="Enrolled on">
                        {`${fmtDate(patient.createdAt)} at ${new Date(
                          patient.createdAt,
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}`}
                      </Field>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-xs text-muted-foreground">
                        Patient portal
                      </dt>
                      <dd className="mt-1 flex flex-wrap items-center gap-2">
                        {patient.patientAccount ? (
                          <>
                            <span
                              className={cn(
                                CHIP,
                                "bg-success-subtle text-success",
                              )}
                            >
                              Active
                            </span>
                            <span className="break-all text-sm text-muted-foreground">
                              {patient.patientAccount.email}
                            </span>
                          </>
                        ) : (
                          <>
                            <span
                              className={cn(
                                CHIP,
                                "bg-muted text-muted-foreground",
                              )}
                            >
                              Not enrolled
                            </span>
                            {onInvitePortal && (
                              <Button
                                variant="outline"
                                className="h-9"
                                onClick={() => onInvitePortal(patient)}
                              >
                                Invite to portal
                              </Button>
                            )}
                          </>
                        )}
                      </dd>
                    </div>
                  </dl>
                </Section>
              </div>
            </TabsContent>

            {/* Clinical */}
            <TabsContent value="clinical" className="w-full min-w-0 flex-none">
              <EmptyState
                icon={Stethoscope}
                title="No vitals or clinical notes shown here"
                help="Vitals recorded at triage and encounter notes will appear here once this tab is connected to the patient's encounter data."
              />
            </TabsContent>

            {/* Appointments */}
            <TabsContent
              value="appointments"
              className="w-full min-w-0 flex-none"
            >
              {appointments.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="No appointments"
                  help="This patient has no appointment history."
                />
              ) : (
                <ul className="divide-y overflow-hidden rounded-lg border bg-card">
                  {appointments.map((apt) => (
                    <li
                      key={apt.id}
                      className="flex flex-col gap-2 p-4 hover:bg-muted sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{apt.specialty}</p>
                        <p className="text-xs text-muted-foreground">
                          {apt.doctor} · {apt.room}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <p className="text-sm tabular-nums">
                          {apt.date} at {apt.time}
                        </p>
                        <span
                          className={cn(
                            CHIP,
                            apt.status === "CONFIRMED"
                              ? "bg-success-subtle text-success"
                              : "bg-info-subtle text-info",
                          )}
                        >
                          {apt.status}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>

            {/* Prescriptions and labs */}
            <TabsContent
              value="prescriptions"
              className="w-full min-w-0 flex-none space-y-6"
            >
              <div>
                <h3 className="mb-2 text-base font-semibold">Prescriptions</h3>
                {prescriptions.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title="No prescriptions"
                    help="Active and past prescriptions will be listed here."
                  />
                ) : (
                  <ul className="divide-y overflow-hidden rounded-lg border bg-card">
                    {prescriptions.map((rx) => (
                      <li
                        key={rx.id}
                        className="flex items-center justify-between gap-3 p-4 hover:bg-muted"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{rx.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {rx.dosage} · Prescribed by {rx.doctor}
                          </p>
                        </div>
                        <span
                          className={cn(
                            CHIP,
                            "shrink-0 bg-success-subtle text-success",
                          )}
                        >
                          {rx.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-base font-semibold">Lab results</h3>
                {labReports.length === 0 ? (
                  <EmptyState
                    icon={FlaskConical}
                    title="No lab results"
                    help="Released laboratory results will be listed here."
                  />
                ) : (
                  <ul className="divide-y overflow-hidden rounded-lg border bg-card">
                    {labReports.map((lab) => (
                      <li
                        key={lab.id}
                        className="flex items-center justify-between gap-3 p-4 hover:bg-muted"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{lab.test}</p>
                          <p className="text-xs text-muted-foreground">
                            {lab.date} · {lab.doctor}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-sm">
                          {lab.result}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </TabsContent>

            <TabsContent
              value="privacy"
              className="w-full min-w-0 flex-none space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <ShieldAlert className="h-4 w-4 text-destructive" />
                    Emergency break-glass access
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Temporarily unlock restricted clinical categories for urgent
                    care. Fully audited and alerts administrators.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setBreakGlassOpen(true)}
                >
                  Break-glass access
                </Button>
              </div>

              <Section title="Patient consents (NDPA)">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!consentPurpose.trim() || !consentScope.trim()) return;
                    captureConsentMutation.mutate(
                      {
                        patientId: patient.id,
                        purpose: consentPurpose.trim(),
                        scope: consentScope.trim(),
                      },
                      {
                        onSuccess: () => {
                          setConsentPurpose("");
                          setConsentScope("");
                          refetchConsents();
                        },
                      },
                    );
                  }}
                  className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
                >
                  <div className="space-y-1">
                    <Label htmlFor="cPurpose" className="text-xs">
                      Purpose
                    </Label>
                    <Input
                      id="cPurpose"
                      value={consentPurpose}
                      onChange={(e) => setConsentPurpose(e.target.value)}
                      placeholder="e.g. Treatment & diagnostics"
                      className="h-9 text-xs"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="cScope" className="text-xs">
                      Scope
                    </Label>
                    <Input
                      id="cScope"
                      value={consentScope}
                      onChange={(e) => setConsentScope(e.target.value)}
                      placeholder="e.g. EMR, Lab, Prescriptions"
                      className="h-9 text-xs"
                      required
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={captureConsentMutation.isPending}
                      className="h-9 w-full gap-1.5"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Record consent
                    </Button>
                  </div>
                </form>

                {consents.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No consent records captured for this patient yet.
                  </p>
                ) : (
                  <ul className="divide-y rounded-md border">
                    {consents.map((c) => (
                      <li
                        key={c.id}
                        className="flex items-center justify-between gap-3 p-3 text-xs"
                      >
                        <div>
                          <p className="font-medium text-foreground">
                            {c.purpose}
                          </p>
                          <p className="text-muted-foreground">
                            Scope: {c.scope} · Granted{" "}
                            {new Date(c.grantedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              CHIP,
                              c.status === "GRANTED"
                                ? "bg-success-subtle text-success"
                                : "bg-destructive-subtle text-destructive",
                            )}
                          >
                            {c.status}
                          </span>
                          {c.status === "GRANTED" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              disabled={withdrawConsentMutation.isPending}
                              onClick={() =>
                                withdrawConsentMutation.mutate(
                                  { id: c.id, patientId: patient.id },
                                  { onSuccess: () => refetchConsents() },
                                )
                              }
                            >
                              Withdraw
                            </Button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
      <BreakGlassDialog
        open={breakGlassOpen}
        patientId={patient.id}
        patientName={getFullName(patient)}
        onClose={() => setBreakGlassOpen(false)}
      />
    </Dialog>
  );
}