"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  HeartHandshake,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isPatient = useAuthStore((state) => state.isPatient);
  const clearSession = useAuthStore((state) => state.clearSession);
  const account = useAuthStore((state) => state.account);
  const patient = useAuthStore((state) => state.patient);
  const tenant = useAuthStore((state) => state.tenant);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated()) {
        router.replace("/login?tab=patient");
      } else if (!isPatient()) {
        // If staff user accidentally visits /patient/dashboard, redirect them to staff dashboard
        router.replace("/dashboard");
      }
    }
  }, [mounted, isAuthenticated, isPatient, router]);

  function handleSignOut() {
    clearSession();
    toast.success("Signed out of Patient Portal");
    router.push("/login?tab=patient");
  }

  if (!mounted || !isAuthenticated() || !isPatient()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <p className="text-xs">Loading Patient Health Portal...</p>
        </div>
      </div>
    );
  }

  const displayName = patient
    ? `${patient.firstName} ${patient.lastName}`
    : account?.email || "Patient Portal";

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-emerald-500/20">
      {/* Patient Portal Header */}
      <header className="border-b border-emerald-500/20 bg-card/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand & Portal Badge */}
          <div className="flex items-center gap-3">
            <Link
              href="/patient/dashboard"
              className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-sky-400 text-white shadow-md shadow-emerald-500/20"
            >
              <HeartHandshake className="size-5" />
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-foreground text-sm sm:text-base">
                  {tenant?.name ?? "VitalCore Health Network"}
                </span>
                <Badge
                  variant="outline"
                  className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 text-[10px] font-bold py-0"
                >
                  <ShieldCheck className="size-3 mr-1" />
                  Patient Portal
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground font-medium -mt-0.5">
                {displayName} {patient?.medicalRecordNo ? `• ${patient.medicalRecordNo}` : ""}
              </p>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleSignOut}
              className="rounded-xl text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-500/10 font-semibold"
            >
              <LogOut className="size-3.5 mr-1" />
              <span>Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
