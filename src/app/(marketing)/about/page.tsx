import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Database,
  Lock,
  Server,
  Shield,
  Sparkles,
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
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "About VitalCore — Multi-Tenant Healthcare Cloud Infrastructure",
  description:
    "Learn how VitalCore is building the secure, cloud-native operational backbone for clinics, diagnostics centers, and hospital networks worldwide.",
  path: "/about",
  keywords: ["about VitalCore", "healthcare SaaS company", "clinical software team"],
});

const coreValues = [
  {
    title: "Clinical Accuracy & Patient Safety",
    description:
      "Every workflow — from vitals and allergy alerts to pharmacy dispensing and radiology catalogs — is modeled around real clinical encounters and medical protocols.",
    icon: Activity,
    color: "from-sky-500/20 to-blue-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    title: "Absolute Multi-Tenant Isolation",
    description:
      "Every healthcare organization operates in a strictly separated workspace with isolated staff roles, patient identifiers, custom configurations, and audit logging.",
    icon: Shield,
    color: "from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "High-Availability Cloud Architecture",
    description:
      "Designed for 99.99% uptime with sub-second response times, automated backups, and encrypted storage so clinicians never experience downtime during emergency triage.",
    icon: Zap,
    color: "from-violet-500/20 to-purple-500/10 text-violet-600 dark:text-violet-400",
  },
];

const securityStandards = [
  {
    title: "Row-Level Multi-Tenancy",
    desc: "Cryptographic tenant IDs partition every database transaction, preventing cross-tenant leakage.",
    icon: Database,
  },
  {
    title: "End-to-End Encryption",
    desc: "AES-256 encryption at rest for records and TLS 1.3 encryption for all data in transit.",
    icon: Lock,
  },
  {
    title: "Comprehensive Audit Logs",
    desc: "Immutable change logs track all patient updates, diagnosis signings, and medication dispensings.",
    icon: CheckCircle2,
  },
  {
    title: "Automated Data Governance",
    desc: "Configurable patient consent, medical record export, and automated backup replication.",
    icon: Server,
  },
];

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* Header */}
      <header className="mx-auto max-w-3xl text-center">
        <ScrollReveal animation="fade-down">
          <Badge variant="secondary" className="mb-4">
            Our Mission & Architecture
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-balance">
            Reinventing clinical operations for the modern era
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg leading-relaxed">
            {siteConfig.name} was built to solve a critical healthcare problem: fragmented medical records, fragile spreadsheets, and disconnected systems. We provide clinics and hospital networks with one unified, secure operating system.
          </p>
        </ScrollReveal>
      </header>

      {/* Core Pillars */}
      <section className="mt-16 grid gap-6 md:grid-cols-3">
        {coreValues.map(({ title, description, icon: Icon, color }, idx) => (
          <ScrollReveal key={title} animation="fade-up" delay={idx * 100}>
            <Card className="glass-card h-full border border-border/60 bg-card/60 backdrop-blur-md">
              <CardHeader>
                <div
                  className={`mb-3 flex size-12 items-center justify-center rounded-xl bg-gradient-to-br ${color}`}
                >
                  <Icon className="size-6" aria-hidden="true" />
                </div>
                <CardTitle className="text-lg font-bold">{title}</CardTitle>
                <CardDescription className="text-sm text-muted-foreground leading-relaxed">
                  {description}
                </CardDescription>
              </CardHeader>
            </Card>
          </ScrollReveal>
        ))}
      </section>

      {/* Architecture & Security Section */}
      <section className="mt-20 rounded-3xl border border-border/60 bg-card/60 p-8 sm:p-12 backdrop-blur-md">
        <ScrollReveal animation="fade-up">
          <div className="mx-auto max-w-3xl text-center mb-12">
            <Badge variant="outline" className="border-primary/30 text-primary mb-3">
              Built For Enterprise Trust
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Engineered with Security at Every Layer
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              How VitalCore guarantees data sovereignty, regulatory compliance, and system resiliency.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {securityStandards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.title} animation="fade-up" delay={idx * 80}>
                <div className="rounded-2xl border border-border/50 bg-background/60 p-5 space-y-2 h-full">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </div>
                  <p className="font-semibold text-sm text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        <ScrollReveal animation="fade-up" delay={200}>
          <div className="mt-12 text-center">
            <Button
              size="lg"
              className="bg-gradient-to-r from-sky-600 to-teal-600 text-white shadow-md rounded-xl font-semibold"
              asChild
            >
              <Link href="/plans">
                <span>Explore subscription tiers</span>
                <ArrowRight className="size-4 ml-2" />
              </Link>
            </Button>
          </div>
        </ScrollReveal>
      </section>
    </article>
  );
}
