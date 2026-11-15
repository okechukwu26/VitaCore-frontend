import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CreditCard,
  Microscope,
  Pill,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import {
  createPageMetadata,
  organizationJsonLd,
  softwareApplicationJsonLd,
} from "@/lib/seo";

export const metadata = createPageMetadata({
  title: `${siteConfig.name} — Multi-Tenant Healthcare Operations Platform`,
  description:
    "Run your clinic or hospital on one secure cloud platform. Electronic medical records, scheduling, pharmacy, laboratory workflows, and billing with tenant isolation.",
  path: "/",
  keywords: [
    "healthcare operations platform",
    "multi-tenant hospital management system",
    "clinic EMR SaaS",
    "patient portal cloud software",
    "VitalCore",
  ],
});

const features = [
  {
    title: "EMR and encounters",
    description:
      "SOAP notes, vital signs, ICD-10 diagnosis coding, and a structured clinical history for every patient.",
    icon: Stethoscope,
  },
  {
    title: "Queue and scheduling",
    description:
      "Appointment booking, triage queues, doctor availability, and a live waiting-room view.",
    icon: CalendarDays,
  },
  {
    title: "Pharmacy",
    description:
      "Electronic prescriptions, dispensary stock checks, dosage records, and low-stock alerts.",
    icon: Pill,
  },
  {
    title: "Laboratory and radiology",
    description:
      "Order catalog, sample tracking, result release, imaging reports, and notifications to the requesting clinician.",
    icon: Microscope,
  },
  {
    title: "Billing",
    description:
      "Invoicing, point-of-sale receipts, and subscription billing in NGN, USD, and other supported currencies.",
    icon: CreditCard,
  },
  {
    title: "Multi-tenant by design",
    description:
      "Each hospital or clinic manages its own locations, departments, staff roles, and audit history.",
    icon: Building2,
  },
];

const modules = [
  { name: "Front desk", detail: "Appointments, check-in, queue" },
  { name: "Clinical care", detail: "Consultations, triage, admissions" },
  { name: "Diagnostics", detail: "Laboratory, radiology, blood bank" },
  { name: "Pharmacy and supply", detail: "Dispensing, inventory, procurement" },
  { name: "Finance", detail: "Invoices, receipts, payroll" },
  { name: "Staff and HR", detail: "Rota, attendance, leave, timesheets" },
];

const tenantLayers = [
  { layer: "Organization", detail: "Currency, subscription tier, billing" },
  { layer: "Locations", detail: "Clinics, wards, consulting rooms, beds" },
  { layer: "Staff and roles", detail: "Doctors, nurses, lab, pharmacy, billing" },
  { layer: "Patients and records", detail: "MRN, encounters, prescriptions, vitals" },
];

const controls = [
  {
    title: "Role-based access",
    desc: "Permissions per role and per location for doctors, nurses, pharmacists, and billing staff.",
  },
  {
    title: "Plan limits",
    desc: "Configurable limits on staff seats, locations, and monthly appointments.",
  },
  {
    title: "Audit log",
    desc: "Clinical edits, prescriptions, and status changes are recorded with user and time.",
  },
  {
    title: "Patient portal",
    desc: "Patients sign in to review their encounters and prescriptions.",
  },
];

export default function HomePage() {
  const jsonLd = [organizationJsonLd(), softwareApplicationJsonLd()];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="border-b bg-background">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <p className="text-sm font-medium text-primary">
              Hospital and clinic management
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              One system for every department in your facility
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              VitalCore brings medical records, patient queues, pharmacy,
              diagnostics, billing, and staff scheduling into a single
              workspace, with each organization&apos;s data kept separate.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="h-11 px-6" asChild>
                <Link href="/signup">
                  Start 14-day free trial
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-11 px-6" asChild>
                <Link href="/plans">View plans</Link>
              </Button>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              No credit card required.{" "}
              <Link
                href="/login?tab=patient"
                className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >
                Patient portal sign in
              </Link>
            </p>
          </div>

          {/* Module overview — structural, no patient data */}
          <div className="rounded-xl border bg-card">
            <div className="border-b px-5 py-4">
              <p className="text-sm font-semibold">Workspace modules</p>
              <p className="text-sm text-muted-foreground">
                Included in every organization
              </p>
            </div>
            <ul className="divide-y">
              {modules.map((m) => (
                <li
                  key={m.name}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <span className="text-sm font-medium">{m.name}</span>
                  <span className="text-right text-sm text-muted-foreground">
                    {m.detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Built around how care is actually delivered
            </h2>
            <p className="mt-3 text-muted-foreground">
              Each module follows a real clinical or administrative workflow
              and shares one patient record.
            </p>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-card p-6">
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                  <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {f.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Multi-tenant */}
      <section className="border-y bg-card py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Security and access
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Separate data for every organization, central control for yours
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Every record is scoped to a tenant. Staff only see the locations
              and modules their role allows, and changes are written to an
              audit log.
            </p>

            <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {controls.map((c) => (
                <div key={c.title}>
                  <dt className="text-sm font-semibold">{c.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {c.desc}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="self-start rounded-xl border bg-background">
            <div className="border-b px-5 py-4">
              <p className="text-sm font-semibold">How a tenant is structured</p>
            </div>
            <ol className="divide-y">
              {tenantLayers.map((t, i) => (
                <li key={t.layer} className="flex gap-4 px-5 py-4">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-semibold text-accent-foreground">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{t.layer}</p>
                    <p className="text-sm text-muted-foreground">{t.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-primary p-8 text-primary-foreground sm:p-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Set up your organization in minutes
              </h2>
              <p className="mt-2 text-primary-foreground/80">
                Create a workspace, invite your staff, and start with a 14-day
                free trial.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button
                size="lg"
                variant="secondary"
                className="h-11 px-6"
                asChild
              >
                <Link href="/signup">Create organization</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 border-primary-foreground/30 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                asChild
              >
                <Link href="/login?tab=patient">Patient portal</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}