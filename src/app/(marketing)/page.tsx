import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  HeartHandshake,
  Lock,
  Microscope,
  Pill,
  Shield,
  Sparkles,
  Stethoscope,
  Users,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { siteConfig } from "@/lib/site-config";
import {
  createPageMetadata,
  organizationJsonLd,
  softwareApplicationJsonLd,
} from "@/lib/seo";

export const metadata = createPageMetadata({
  title: `${siteConfig.name} — Modern Multi-Tenant Healthcare Operations Platform`,
  description:
    "Run your clinic or hospital on a unified, secure cloud platform. Electronic medical records, scheduling, digital pharmacy, laboratory workflows, and billing with complete tenant isolation.",
  path: "/",
  keywords: [
    "healthcare operations platform",
    "multi-tenant hospital management system",
    "clinic EMR SaaS",
    "patient portal cloud software",
    "VitalCore",
  ],
});

const clinicalFeatures = [
  {
    title: "EMR & Encounters",
    description:
      "Comprehensive digital health records with soap notes, vital signs tracking, ICD-10 diagnostic coding, and structured clinical history.",
    icon: Stethoscope,
    badge: "Core Workflow",
    color: "from-sky-500/20 to-blue-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    title: "Queue & Scheduling",
    description:
      "Intelligent appointment management with automated triage queues, doctor availability tracking, and live waiting room status displays.",
    icon: CalendarDays,
    badge: "Automated",
    color: "from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Digital Pharmacy",
    description:
      "Full prescription lifecycle: electronic clinician orders, dispensary stock verification, dosage tracking, and inventory depletion alerts.",
    icon: Pill,
    badge: "Inventory Linked",
    color: "from-violet-500/20 to-purple-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    title: "Laboratory & Radiology",
    description:
      "Order catalog with sample tracking, diagnostic result release, imaging reports, and automated notification to attending physicians.",
    icon: Microscope,
    badge: "Diagnostic Suite",
    color: "from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    title: "Multi-Currency Billing",
    description:
      "Automated invoicing, point-of-sale receipting, and subscription plan billing with support for NGN, USD, and global payment gateways.",
    icon: CreditCard,
    badge: "Revenue Ops",
    color: "from-emerald-500/20 to-cyan-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Multi-Tenant Architecture",
    description:
      "Guaranteed workspace isolation. Each hospital or clinic controls its own locations, departments, staff roles, and audit compliance.",
    icon: Building2,
    badge: "Enterprise Security",
    color: "from-indigo-500/20 to-blue-500/10 text-indigo-600 dark:text-indigo-400",
  },
];

const platformMetrics = [
  { value: "150+", label: "Hospitals & Clinics", sub: "Active healthcare organizations" },
  { value: "1.2M+", label: "Encounters Managed", sub: "Secure, audit-ready clinical records" },
  { value: "100%", label: "Tenant Isolation", sub: "Strict row-level cryptographic separation" },
  { value: "99.99%", label: "Guaranteed Uptime", sub: "Enterprise grade reliability & SLA" },
];

export default function HomePage() {
  const jsonLd = [organizationJsonLd(), softwareApplicationJsonLd()];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 bg-radial-[at_50%_-20%] from-sky-500/10 via-background to-background py-20 sm:py-28 lg:py-32">
        {/* Ambient Glows */}
        <div
          className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 size-[650px] rounded-full bg-gradient-to-tr from-sky-400/15 via-teal-300/10 to-transparent blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <ScrollReveal animation="fade-down" delay={0}>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary shadow-xs backdrop-blur-md">
                <Sparkles className="size-3.5" />
                <span>Next-Generation Healthcare SaaS</span>
                <span className="h-3 w-px bg-primary/30" />
                <span className="font-normal opacity-90">Multi-Tenant Ready</span>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={100}>
              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Run your clinic or hospital on{" "}
                <span className="text-gradient-cyan">one secure platform</span>
              </h1>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={200}>
              <p className="mt-6 text-lg text-muted-foreground text-pretty sm:text-xl leading-relaxed">
                VitalCore unifies Electronic Medical Records (EMR), patient queues, digital pharmacy, diagnostics, and multi-location operations — engineered specifically for modern healthcare facilities.
              </p>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={300}>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button
                  size="lg"
                  className="h-12 w-full sm:w-auto px-7 bg-gradient-to-r from-sky-600 via-teal-600 to-emerald-600 text-white font-semibold shadow-lg shadow-sky-600/25 hover:shadow-xl hover:shadow-sky-600/35 hover:-translate-y-0.5 transition-all text-base rounded-xl"
                  asChild
                >
                  <Link href="/signup">
                    <span className="flex items-center gap-2">
                      <span>Start 14-day free trial</span>
                      <ArrowRight className="size-4" />
                    </span>
                  </Link>
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 w-full sm:w-auto px-7 font-medium rounded-xl border-border/80 hover:bg-muted/80 text-base"
                  asChild
                >
                  <Link href="/plans">View subscription plans</Link>
                </Button>

                <Button
                  size="lg"
                  variant="ghost"
                  className="h-12 w-full sm:w-auto px-6 font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 rounded-xl"
                  asChild
                >
                  <Link href="/login?tab=patient">
                    <HeartHandshake className="size-4 mr-2" />
                    <span>Patient portal</span>
                  </Link>
                </Button>
              </div>
            </ScrollReveal>

            {/* Quick Trust Badges */}
            <ScrollReveal animation="fade-up" delay={400}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-emerald-500" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-emerald-500" />
                  <span>Instant tenant setup</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-emerald-500" />
                  <span>HIPAA & GDPR aligned</span>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Interactive Platform Mockup Preview */}
          <ScrollReveal animation="zoom-in" delay={350} className="mx-auto mt-16 max-w-5xl">
            <div className="relative rounded-2xl border border-border/60 bg-card/80 p-2 shadow-2xl backdrop-blur-xl sm:p-4 glow-cyan">
              <div className="flex items-center justify-between border-b border-border/40 pb-3 px-3">
                <div className="flex items-center gap-2">
                  <div className="size-3 rounded-full bg-rose-500/80" />
                  <div className="size-3 rounded-full bg-amber-500/80" />
                  <div className="size-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-xs font-medium text-muted-foreground">
                    VitalCore Clinical Workspace • St. Nicholas Hospital (Lagos Branch)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live Sync
                  </span>
                </div>
              </div>

              {/* Mock Dashboard Grid */}
              <div className="grid gap-3 pt-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border/50 bg-background/70 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Waiting Room Queue</span>
                    <span className="font-semibold text-primary">12 Patients</span>
                  </div>
                  <p className="text-xl font-bold text-foreground">Dr. Amaka Okafor</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    Next: Emeka Adeleke (MRN-2026-0042)
                  </p>
                </div>

                <div className="rounded-xl border border-border/50 bg-background/70 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Pharmacy Dispense</span>
                    <span className="font-semibold text-emerald-600">8 Orders Ready</span>
                  </div>
                  <p className="text-xl font-bold text-foreground">Rx Verification</p>
                  <p className="text-xs text-muted-foreground">
                    Amoxicillin 500mg • Paracetamol IV
                  </p>
                </div>

                <div className="rounded-xl border border-border/50 bg-background/70 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Diagnostic Orders</span>
                    <span className="font-semibold text-sky-600">4 Lab • 2 X-Ray</span>
                  </div>
                  <p className="text-xl font-bold text-foreground">Lab & Radiology</p>
                  <p className="text-xs text-muted-foreground">
                    Full Blood Count (FBC) • Chest X-Ray
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Stats Bar */}
          <div className="mx-auto mt-16 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {platformMetrics.map((stat, idx) => (
              <ScrollReveal key={stat.label} animation="fade-up" delay={idx * 100}>
                <div className="glass-card rounded-2xl border border-border/60 bg-card/70 p-6 text-center backdrop-blur-md">
                  <p className="text-3xl font-extrabold tracking-tight text-primary">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {stat.sub}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Clinical Features Section */}
      <section id="features" className="py-20 sm:py-28 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal animation="fade-up">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="secondary" className="mb-4">
                Clinical Workflow Suite
              </Badge>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-balance">
                Everything your medical care team needs to excel
              </h2>
              <p className="mt-4 text-base text-muted-foreground leading-relaxed">
                Purpose-built modules specifically structured to match authentic clinical protocols, tenant data security, and hospital billing workflows.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {clinicalFeatures.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <ScrollReveal key={feature.title} animation="fade-up" delay={idx * 80}>
                  <Card className="glass-card h-full border border-border/60 bg-card/60 backdrop-blur-md hover:border-primary/40 transition-all group">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-3">
                        <div
                          className={`flex size-11 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} shadow-xs group-hover:scale-105 transition-transform`}
                        >
                          <Icon className="size-5" aria-hidden="true" />
                        </div>
                        <span className="rounded-full bg-muted/80 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                          {feature.badge}
                        </span>
                      </div>
                      <CardTitle className="text-lg font-bold text-foreground">
                        {feature.title}
                      </CardTitle>
                      <CardDescription className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Multi-Tenant Deep Dive Section */}
      <section className="border-y border-border/40 bg-muted/20 py-20 sm:py-28 relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <ScrollReveal animation="fade-right">
              <div className="space-y-6">
                <Badge variant="outline" className="border-primary/40 text-primary">
                  Multi-Tenant Security Architecture
                </Badge>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Enterprise isolation with centralized management
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  VitalCore executes each tenant inside a strictly partitioned workspace. Your staff, locations, departments, patients, and inventory records remain mathematically isolated, protected by row-level cryptographic boundary controls.
                </p>

                <div className="grid gap-3 sm:grid-cols-2 pt-2">
                  {[
                    {
                      title: "Role-Based RBAC",
                      desc: "Granular access for Doctors, Nurses, Pharmacists, and Billing clerks.",
                    },
                    {
                      title: "Tier Limits & Quotas",
                      desc: "Configurable limits on staff seats, storage, and monthly lab tests.",
                    },
                    {
                      title: "Full Audit Trails",
                      desc: "Every clinical edit, prescription, and status update is logged.",
                    },
                    {
                      title: "Patient Self-Portal",
                      desc: "Dedicated patient login to review encounters and prescriptions.",
                    },
                  ].map((item) => (
                    <div key={item.title} className="rounded-xl border border-border/50 bg-card/60 p-3.5 backdrop-blur-sm">
                      <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
                        <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                        <span>{item.title}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="fade-left" delay={150}>
              <Card className="border border-border/60 bg-card/80 shadow-xl backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-lg font-bold">
                    Tenant Architecture Snapshot
                  </CardTitle>
                  <CardDescription>
                    Direct mapping of the VitalCore multi-tenant operational stack
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    {[
                      {
                        layer: "Tenant Root",
                        detail: "Organization ID • Custom Currency • Subscription Tier (Basic/Standard/Pro/Ent)",
                        bg: "bg-sky-500/10 border-sky-500/20 text-sky-700 dark:text-sky-300",
                      },
                      {
                        layer: "Branch & Locations",
                        detail: "Multiple physical clinics, wards, consulting rooms, and bed capacity",
                        bg: "bg-teal-500/10 border-teal-500/20 text-teal-700 dark:text-teal-300",
                      },
                      {
                        layer: "Staff & RBAC Roles",
                        detail: "Doctors, Nurses, Lab Technicians, Pharmacists with scoped permissions",
                        bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300",
                      },
                      {
                        layer: "Patient Registry & EMR",
                        detail: "Auto-generated MRN, Encounters, Diagnoses, Prescriptions & Vitals",
                        bg: "bg-violet-500/10 border-violet-500/20 text-violet-700 dark:text-violet-300",
                      },
                    ].map((item) => (
                      <div
                        key={item.layer}
                        className={`rounded-xl border p-3 ${item.bg}`}
                      >
                        <div className="flex items-center justify-between font-semibold text-xs">
                          <span>{item.layer}</span>
                          <span className="text-[10px] uppercase font-bold opacity-75">Isolated</span>
                        </div>
                        <p className="mt-0.5 text-xs opacity-90">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-20 sm:py-28 relative">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal animation="zoom-in">
            <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-b from-sky-950 via-slate-900 to-black p-8 text-center text-white shadow-2xl sm:p-14 glow-cyan">
              <div
                className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 size-96 rounded-full bg-primary/25 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative space-y-6">
                <Badge className="bg-primary/20 text-primary-foreground border-primary/30">
                  Ready to upgrade your clinic?
                </Badge>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-balance">
                  Start delivering streamlined medical care today
                </h2>
                <p className="mx-auto max-w-2xl text-slate-300 text-sm sm:text-base leading-relaxed">
                  Join forward-thinking healthcare providers on VitalCore. Provision your dedicated workspace in under 60 seconds with our automated 14-day free trial.
                </p>

                <div className="flex flex-col items-center justify-center gap-3 sm:flex-row pt-4">
                  <Button
                    size="lg"
                    className="h-12 px-8 bg-gradient-to-r from-sky-500 to-emerald-500 text-white font-semibold shadow-lg hover:shadow-sky-500/40 rounded-xl"
                    asChild
                  >
                    <Link href="/signup">
                      <span>Create organization</span>
                      <ArrowRight className="size-4 ml-2" />
                    </Link>
                  </Button>

                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 px-8 border-white/20 bg-white/5 text-white hover:bg-white/10 rounded-xl"
                    asChild
                  >
                    <Link href="/login?tab=patient">
                      <span>Patient portal</span>
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
