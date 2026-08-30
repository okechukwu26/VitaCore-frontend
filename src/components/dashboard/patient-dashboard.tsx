"use client";

import { useState } from "react";
import {
  Activity,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileText,
  Heart,
  HeartHandshake,
  Microscope,
  Pill,
  Plus,
  Receipt,
  Shield,
  Stethoscope,
  User,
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
  usePatientAppointmentsQuery,
  usePatientLabResultsQuery,
  usePatientPrescriptionsQuery,
} from "@/hooks/query/patient";

export function PatientDashboardView() {
  const patient = useAuthStore((state) => state.patient);
  const account = useAuthStore((state) => state.account);
  const tenant = useAuthStore((state) => state.tenant);
  const currencySymbol = tenant?.defaultCurrency === "NGN" ? "₦" : "$";

  const mrn = patient?.medicalRecordNo || "MRN-2026-0042";
  const fullName = patient ? `${patient.firstName} ${patient.lastName}` : "Valued Patient";

  const { data: appointments = [] } = usePatientAppointmentsQuery(patient?.id);
  const { data: prescriptions = [] } = usePatientPrescriptionsQuery(patient?.id);
  const { data: labReports = [] } = usePatientLabResultsQuery(patient?.id);

  return (
    <div className="space-y-8 pb-10">
      {/* Patient Profile Card & Identification Bar */}
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-teal-950/30 to-background p-6 sm:p-8 backdrop-blur-xl shadow-xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow-lg">
              <HeartHandshake className="size-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {fullName}
                </h1>
                <Badge className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 font-bold">
                  Active Patient
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Medical Record Number: <span className="font-bold text-foreground font-mono">{mrn}</span> • Portal ID: {account?.email || "patient@portal"}
              </p>
            </div>
          </div>

          {/* Clinical Demographic Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-border/60 bg-background/60 px-3.5 py-2 text-center backdrop-blur-md">
              <p className="text-[10px] uppercase font-bold text-muted-foreground">Blood Group</p>
              <p className="text-sm font-extrabold text-primary">{patient?.bloodGroup || "O+"}</p>
            </div>

            <div className="rounded-xl border border-border/60 bg-background/60 px-3.5 py-2 text-center backdrop-blur-md">
              <p className="text-[10px] uppercase font-bold text-muted-foreground">Genotype</p>
              <p className="text-sm font-extrabold text-foreground">{patient?.genotype || "AA"}</p>
            </div>

            <Button
              size="sm"
              className="rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white font-semibold shadow-md text-xs h-10 px-4"
              onClick={() => toast.info("Opening Appointment Scheduler...")}
            >
              <Plus className="size-3.5 mr-1.5" />
              <span>Book Appointment</span>
            </Button>
          </div>
        </div>
      </div>

      {/* 4 Patient Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Next Appointment", value: "Sept 4, 10:00 AM", sub: "Dr. Amaka Okafor (Room 04)", icon: CalendarDays, color: "from-sky-500/20 to-blue-500/10 text-sky-600 dark:text-sky-400" },
          { title: "Active Prescriptions", value: "2 Medications", sub: "Refills available at Dispensary", icon: Pill, color: "from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400" },
          { title: "Diagnostic Reports", value: "3 Available", sub: "All signed & verified", icon: Microscope, color: "from-violet-500/20 to-purple-500/10 text-violet-600 dark:text-violet-400" },
          { title: "Outstanding Billing", value: `${currencySymbol}0.00`, sub: "All invoices settled", icon: CreditCard, color: "from-teal-500/20 to-emerald-500/10 text-teal-600 dark:text-teal-400" },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground">{m.title}</CardTitle>
                <div className={`flex size-8 items-center justify-center rounded-lg bg-gradient-to-br ${m.color}`}>
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-extrabold text-foreground truncate">{m.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Grid: Appointments & Active Prescriptions */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Appointments */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">Scheduled Clinic Consultations</CardTitle>
                <CardDescription className="text-xs">
                  Your upcoming doctor encounters and clinical follow-ups
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs">
                {appointments.length} Scheduled
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {appointments.map((apt) => (
              <div
                key={apt.id}
                className="rounded-2xl border border-border/50 bg-background/50 p-4 space-y-2 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-xs text-foreground">{apt.doctor}</p>
                    <p className="text-[11px] text-muted-foreground">{apt.specialty} • {apt.room}</p>
                  </div>
                  <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    {apt.status}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs">
                  <span className="flex items-center text-muted-foreground">
                    <Clock className="size-3.5 mr-1 text-primary" />
                    {apt.date} • {apt.time}
                  </span>
                  <button
                    type="button"
                    onClick={() => toast.info(`Reschedule request for ${apt.id} submitted to front desk.`)}
                    className="font-bold text-primary hover:underline text-[11px]"
                  >
                    Reschedule
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* My Prescriptions */}
        <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">My Active Medications & Prescriptions</CardTitle>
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
            {prescriptions.map((rx) => (
              <div
                key={rx.id}
                className="rounded-2xl border border-border/50 bg-background/50 p-4 space-y-1.5 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-xs text-foreground">{rx.name}</p>
                  <span className="rounded-md bg-violet-500/10 px-2 py-0.5 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                    {rx.status}
                  </span>
                </div>
                <p className="text-xs text-primary font-medium">{rx.dosage}</p>
                <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
                  <span>Prescribed by {rx.doctor}</span>
                  <span>Refills: {rx.refills}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Diagnostic Reports Download Center */}
      <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-sm font-bold">Diagnostic & Laboratory Test Results</CardTitle>
          <CardDescription className="text-xs">
            Review and download official signed pathology and radiology findings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border/40 overflow-hidden rounded-xl border border-border/40 bg-background/40">
            {labReports.map((rep) => (
              <div key={rep.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-2 text-xs hover:bg-muted/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                    <Microscope className="size-4" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-xs">{rep.test}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Ordered by {rep.doctor} • {rep.date}
                    </p>
                    <p className="text-xs text-primary font-medium mt-0.5">{rep.result}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-xl text-xs"
                    onClick={() => toast.success(`Downloading signed report PDF for ${rep.test}`)}
                  >
                    <Download className="size-3.5 mr-1.5" />
                    <span>Download PDF</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
