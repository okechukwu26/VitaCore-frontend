import Link from "next/link";
import { ArrowRight, Database, FileClock, Lock, Server } from "lucide-react";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "About VitalCore — Healthcare operations software",
  description:
    "VitalCore is a multi-tenant cloud platform for clinics, diagnostic centers, and hospital networks.",
  path: "/about",
  keywords: ["about VitalCore", "healthcare SaaS company", "clinical software team"],
});

const principles = [
  {
    title: "Modeled on real workflows",
    description:
      "Vitals, allergy alerts, dispensing, and imaging orders follow the way clinical encounters actually run, not a generic form builder.",
  },
  {
    title: "Separate data per organization",
    description:
      "Each organization has its own staff roles, patient identifiers, configuration, and audit history.",
  },
  {
    title: "Reliable during busy hours",
    description:
      "Front-desk, triage, and pharmacy screens are built to stay fast and readable when queues are long.",
  },
];

const safeguards = [
  {
    title: "Tenant scoping",
    desc: "Every database record carries a tenant ID, and queries are filtered by it.",
    icon: Database,
  },
  {
    title: "Encryption",
    desc: "Data is encrypted in transit with TLS and at rest in storage.",
    icon: Lock,
  },
  {
    title: "Audit logs",
    desc: "Patient updates, diagnosis sign-offs, and dispensing events are logged with user and time.",
    icon: FileClock,
  },
  {
    title: "Backups and export",
    desc: "Scheduled backups and record export for patient and organization requests.",
    icon: Server,
  },
];

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-primary">About</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Software for the day-to-day running of a hospital
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {siteConfig.name} replaces fragmented records, spreadsheets, and
          disconnected tools with one system for clinics and hospital networks.
        </p>
      </header>

      {/* Principles */}
      <section className="mt-16" aria-labelledby="principles-heading">
        <h2
          id="principles-heading"
          className="text-2xl font-semibold tracking-tight"
        >
          How we build
        </h2>
        <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-3">
          {principles.map((p) => (
            <div key={p.title} className="bg-card p-6">
              <dt className="text-base font-semibold">{p.title}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {p.description}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Safeguards */}
      <section className="mt-16" aria-labelledby="safeguards-heading">
        <h2
          id="safeguards-heading"
          className="text-2xl font-semibold tracking-tight"
        >
          Data safeguards
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          What is in place today to protect patient and organization data.
        </p>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {safeguards.map((s) => {
            const Icon = s.icon;
            return (
              <li key={s.title} className="rounded-lg border bg-card p-5">
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <p className="mt-3 text-base font-semibold">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {s.desc}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="mt-10">
          <Button size="lg" className="h-11 px-6" asChild>
            <Link href="/plans">
              View plans
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </article>
  );
}