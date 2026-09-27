import Link from "next/link";
import { Activity, CheckCircle2, Lock, ShieldCheck, HeartHandshake, Sparkles, Mail } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-gradient-to-b from-background via-muted/20 to-muted/50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Main Footer Grid */}
        <div className="grid gap-10 lg:grid-cols-5">
          {/* Brand & Mission Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-bold tracking-tight"
              aria-label={`${siteConfig.name} home`}
            >
              <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-tr from-sky-600 to-teal-500 text-white shadow-sm">
                <Activity className="size-4" aria-hidden="true" />
              </div>
              <span className="text-xl font-extrabold text-foreground">{siteConfig.name}</span>
            </Link>
            <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
              The modern, cloud-native healthcare operations platform. Unifying Electronic Medical Records (EMR), scheduling, clinical triage, diagnostics, pharmacy, and billing in one secure multi-tenant architecture.
            </p>

            {/* Live Telemetry Status Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500"></span>
              </span>
              <span>All Systems Operational (99.99% Uptime)</span>
            </div>
          </div>

          {/* Clinical Modules */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Clinical Modules
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/#features" className="hover:text-primary transition-colors">
                  EMR & Encounters
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-primary transition-colors">
                  Appointments & Queue
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-primary transition-colors">
                  Pharmacy & Dispensing
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-primary transition-colors">
                  Lab & Radiology Catalog
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-primary transition-colors">
                  Inventory Movements
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-primary transition-colors">
                  Billing & Claims
                </Link>
              </li>
            </ul>
          </div>

          {/* Access & Portals */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Portals & Access
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/login?tab=staff" className="hover:text-primary transition-colors">
                  Staff Workspace Login
                </Link>
              </li>
              <li>
                <Link href="/login?tab=patient" className="hover:text-primary transition-colors">
                  Patient Portal Login
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-primary transition-colors">
                  Create Organization
                </Link>
              </li>
              <li>
                <Link href="/plans" className="hover:text-primary transition-colors">
                  Subscription Plans
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-primary transition-colors">
                  Architecture & Security
                </Link>
              </li>
            </ul>
          </div>

          {/* Compliance & Trust */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Security & Compliance
            </h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-emerald-500 shrink-0" />
                <span>Tenant-Isolated Database</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>HIPAA Aligned Standards</span>
              </li>
              <li className="flex items-center gap-2">
                <Lock className="size-4 text-emerald-500 shrink-0" />
                <span>256-bit AES Encryption</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>Automated Audit Logs</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-8 sm:flex-row text-xs text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}, Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/about" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="/about" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
            <Link href="/about" className="hover:text-foreground transition-colors">
              Security Overview
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
