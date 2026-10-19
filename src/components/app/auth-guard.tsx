"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Building2,
  Eye,
  LogOut,
  Microscope,
  Pill,
  Shield,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { useRolesQuery } from "@/hooks";
import { useAttendanceSSE } from "@/hooks/useAttendanceSSE";

type AuthGuardProps = {
  children: React.ReactNode;
  /** Require ANY of these permission codes to view this route. Owner always passes. */
  requiredAnyPermission?: string[];
  /** Where to send an authenticated-but-unauthorized user. Defaults to the dashboard root. */
  unauthorizedRedirectTo?: string;
};

export function AuthGuard({
  children,
  requiredAnyPermission,
  unauthorizedRedirectTo = "/dashboard",
}: AuthGuardProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Select primitives, not action functions — so the guard actually reacts
  // when auth state changes (logout, session clear, token refresh failure).
  const accessToken = useAuthStore((state) => state.accessToken);
  const account = useAuthStore((state) => state.account);
  const patient = useAuthStore((state) => state.patient);
  const hasAnyPermission = useAuthStore((state) => state.hasAnyPermission);
  const isOwner = useAuthStore((state) => state.isOwner);

  const authenticated = Boolean(accessToken);
  const isPatientSession = Boolean(account || patient);
  const authorized =
    !requiredAnyPermission ||
    isOwner() ||
    hasAnyPermission(requiredAnyPermission);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (!authenticated) {
      router.replace("/login?tab=staff");
      return;
    }

    if (isPatientSession) {
      // Patients should only access the dedicated patient portal route
      router.replace("/patient/dashboard");
      return;
    }

    if (!authorized) {
      router.replace(unauthorizedRedirectTo);
    }
  }, [
    mounted,
    authenticated,
    isPatientSession,
    authorized,
    unauthorizedRedirectTo,
    router,
  ]);

  if (!mounted || !authenticated || isPatientSession || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-xs">Loading your clinical workspace...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

const ROLE_APPEARANCES = [
  "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30",
  "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30",
  "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30",
  "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
];

function appearanceForLabel(label: string): string {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
  }
  return ROLE_APPEARANCES[hash % ROLE_APPEARANCES.length];
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const clearSession = useAuthStore((state) => state.clearSession);
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);
  const getDisplayRoleLabel = useAuthStore(
    (state) => state.getDisplayRoleLabel,
  );
  const isOwner = useAuthStore((state) => state.isOwner());

  const displayLabel = getDisplayRoleLabel();
  const displayName = user
    ? `${user.firstName} ${user.lastName}`
    : "Staff Member";

  useAttendanceSSE();

  function handleSignOut() {
    clearSession();
    toast.success("Signed out successfully");
    router.push("/login?tab=staff");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border/60 bg-card/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="flex h-14 sm:h-16 w-full items-center justify-between px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="flex size-7 sm:size-9 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-gradient-to-tr from-sky-600 via-teal-500 to-emerald-400 text-white shadow-md shadow-sky-500/20"
            >
              <Activity className="size-4 sm:size-5" />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="truncate font-extrabold text-foreground text-xs sm:text-sm md:text-base">
                  {tenant?.name ?? "VitalCore Facility"}
                </span>
                <Badge
                  variant="outline"
                  className={`hidden xs:inline-flex shrink-0 text-[9px] sm:text-[10px] font-bold py-0 px-1.5 ${
                    isOwner
                      ? "bg-primary/10 text-primary border-primary/30"
                      : "bg-muted text-muted-foreground border-border"
                  }`}
                >
                  {isOwner && (
                    <ShieldCheck className="size-2.5 sm:size-3 mr-1" />
                  )}
                  {isOwner ? "Owner" : displayLabel}
                </Badge>
              </div>
              <p className="truncate text-[10px] sm:text-[11px] text-muted-foreground font-medium -mt-0.5">
                {displayName} • Staff Workspace
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <Link
              href="/"
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground hidden md:inline-block"
            >
              Marketing site
            </Link>

            {/* Icon-only on mobile, label appears from sm breakpoint up */}
            <Button
              size="icon"
              variant="ghost"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="size-8 sm:size-auto sm:px-3 rounded-lg sm:rounded-xl text-rose-600 hover:text-rose-700 hover:bg-rose-500/10 font-semibold sm:text-xs"
            >
              <LogOut className="size-4 sm:size-3.5 sm:mr-1" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
