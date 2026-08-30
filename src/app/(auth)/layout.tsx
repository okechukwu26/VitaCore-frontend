"use client";

import Link from "next/link";
import { Activity, ArrowLeft } from "lucide-react";

import { siteConfig } from "@/lib/site-config";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col bg-radial-[at_50%_0%] from-sky-500/10 via-background to-background">
      {/* Background ambient lighting */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 size-96 rounded-full bg-primary/15 blur-3xl"
        aria-hidden="true"
      />

      <header className="border-b border-border/40 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-bold tracking-tight"
            aria-label={`${siteConfig.name} home`}
          >
            <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-tr from-sky-600 to-teal-500 text-white shadow-sm">
              <Activity className="size-4" aria-hidden="true" />
            </div>
            <span className="text-lg font-extrabold text-foreground">{siteConfig.name}</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to home</span>
          </Link>
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
