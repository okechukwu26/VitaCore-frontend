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
import { AnnouncementBanner } from "@/components/dashboard/_components/announcement-banner";
import { ProfileAvatarUpload } from "@/components/dashboard/_components/profile-avatar-upload";
import { useTicketNotificationsQuery } from "@/hooks/query/ticket-admin";
import { useAuthStore } from "@/stores/auth-store";
import { useRolesQuery } from "@/hooks";
import { useAttendanceSSE } from "@/hooks/useAttendanceSSE";
import { useGetCurrentSubscription } from "@/hooks/query/subscription";
import { isTrialExpired } from "@/lib/subscription-utils";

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
  const tenant = useAuthStore((state) => state.tenant);
  const hasAnyPermission = useAuthStore((state) => state.hasAnyPermission);
  const isOwner = useAuthStore((state) => state.isOwner);

  const authenticated = Boolean(accessToken);
  const isPatientSession = Boolean(account || patient);
  const authorized =
    !requiredAnyPermission ||
    isOwner() ||
    hasAnyPermission(requiredAnyPermission);

  const updateTenantSubscription = useAuthStore(
    (state) => state.updateTenantSubscription,
  );

  const { data: currentSub } = useGetCurrentSubscription({
    enabled: Boolean(mounted && authenticated && !isPatientSession),
  });

  useEffect(() => {
    if (currentSub) {
      updateTenantSubscription(currentSub);
    }
  }, [currentSub, updateTenantSubscription]);

  const activeSub =
    currentSub !== undefined ? currentSub : tenant?.currentSubscription;
  const trialHasExpired = !isPatientSession && isTrialExpired(activeSub);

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

    if (trialHasExpired) {
      router.replace("/trial-expired");
      return;
    }

    if (!authorized) {
      router.replace(unauthorizedRedirectTo);
    }
  }, [
    mounted,
    authenticated,
    isPatientSession,
    trialHasExpired,
    authorized,
    unauthorizedRedirectTo,
    router,
  ]);

  if (
    !mounted ||
    !authenticated ||
    isPatientSession ||
    trialHasExpired ||
    !authorized
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-xs">
            {trialHasExpired
              ? "Checking workspace subscription..."
              : "Loading your clinical workspace..."}
          </p>
        </div>
      </div>
    );
  }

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
  "bg-info-subtle text-info dark:text-info border-info",
  "bg-accent text-primary dark:text-primary border-primary",
  "bg-info-subtle text-info dark:text-info border-violet-500/30",
  "bg-warning-subtle text-warning dark:text-warning border-warning",
  "bg-success-subtle text-success dark:text-success border-success",
  "bg-destructive-subtle text-destructive dark:text-destructive border-destructive",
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
  const canAccessAdminConsole = useAuthStore(
    (state) =>
      state.isOwnerOrAdmin() ||
      state.hasAnyPermission([
        "ticket:read",
        "ticket:manage",
        "admin:analytics:read",
        "admin:audit:read",
        "admin:announcement:manage",
        "admin:feature-flag:manage",
        "system:monitoring:read",
      ]),
  );
  const { data: notifications = [] } = useTicketNotificationsQuery(true);
  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;

  const displayLabel = getDisplayRoleLabel();
  const displayName = user
    ? `${user.firstName} ${user.lastName}`
    : "Staff Member";

  useAttendanceSSE();

  const { data: liveSub } = useGetCurrentSubscription({
    enabled: Boolean(user && tenant),
  });
  const activeSub = liveSub ?? tenant?.currentSubscription;
  const subStatus = activeSub?.status;
  const trialEndsAt = activeSub?.trialEndsAt;

  useEffect(() => {
    // Only enforce trial countdown when the subscription is actually TRIALING.
    // An ACTIVE (paid) subscription may still carry a historical trialEndsAt date.
    if (subStatus !== "TRIALING" || !trialEndsAt) {
      return;
    }

    const expiryTime = new Date(trialEndsAt).getTime();
    if (isNaN(expiryTime)) return;

    const remaining = expiryTime - Date.now();
    if (remaining <= 0) {
      toast.warning(
        "Your facility free trial has ended. Redirecting to payment...",
      );
      router.replace("/trial-expired");
      return;
    }

    if (remaining < 24 * 60 * 60 * 1000) {
      const timer = setTimeout(() => {
        toast.warning(
          "Your facility free trial has concluded. Redirecting to payment...",
        );
        router.replace("/trial-expired");
      }, remaining);
      return () => clearTimeout(timer);
    }
  }, [subStatus, trialEndsAt, router]);

  function handleSignOut() {
    clearSession();
    toast.success("Signed out successfully");
    router.push("/login?tab=staff");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="flex h-14 sm:h-16 w-full items-center justify-between px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="flex size-7 sm:size-9 shrink-0 items-center justify-center rounded-lg sm:rounded-lg bg-primary text-primary-foreground"
            >
              <Activity className="size-4 sm:size-5" />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="truncate font-semibold text-foreground text-xs sm:text-sm md:text-base">
                  {tenant?.name ?? "VitalCore Facility"}
                </span>
                <Badge
                  variant="outline"
                  className={`hidden xs:inline-flex shrink-0 text-xs sm:text-xs font-bold py-0 px-1.5 ${isOwner
                    ? "bg-accent text-primary border-primary"
                    : "bg-muted text-muted-foreground border-border"
                    }`}
                >
                  {isOwner && (
                    <ShieldCheck className="size-2.5 sm:size-3 mr-1" />
                  )}
                  {isOwner ? "Owner" : displayLabel}
                </Badge>
              </div>
              <p className="truncate text-xs sm:text-xs text-muted-foreground font-medium -mt-0.5">
                {displayName} • Staff Workspace
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/portal/feedback"
              className="relative inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <span>Feedback</span>
              {unreadNotificationCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {unreadNotificationCount}
                </span>
              )}
            </Link>



            <Link
              href="/"
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground hidden md:inline-block"
            >
              Marketing site
            </Link>

            <ProfileAvatarUpload variant="header" />

            {/* Icon-only on mobile, label appears from sm breakpoint up */}
            <Button
              size="icon"
              variant="ghost"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="size-8 sm:size-auto sm:px-3 rounded-lg sm:rounded-lg text-destructive hover:text-destructive hover:bg-destructive-subtle font-semibold sm:text-xs"
            >
              <LogOut className="size-4 sm:size-3.5 sm:mr-1" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <AnnouncementBanner />

      <div className="flex flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
