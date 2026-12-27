"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Activity, Building2, ChevronRight, Fingerprint } from "lucide-react";

import {
  type LoginResult,
  PatientTenantSummary,
  TenantSummary,
} from "@/lib/api/auth";
import {
  authenticatePasskey,
  type WebAuthnAssertionPayload,
  type WebAuthnRequestOptionsJSON,
} from "@/lib/webauthn";
import {
  LoginFormValues,
  loginSchema,
  PatientLoginFormValues,
  patientLoginSchema,
} from "@/lib/validations/auth";
import { useAuthStore } from "@/stores/auth-store";
import { isTrialExpired } from "@/lib/subscription-utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useIdentifyUserMutation,
  useIdentifyPatientMutation,
  useLoginPatientMutation,
  useLoginUserMutation,
} from "@/hooks/mutation";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tabParam = searchParams.get("tab");
  const defaultTab = tabParam === "patient" ? "patient" : "staff";

  const [activeTab, setActiveTab] = useState<"staff" | "patient">(defaultTab);

  useEffect(() => {
    if (tabParam === "patient") {
      setActiveTab("patient");
    } else if (tabParam === "staff") {
      setActiveTab("staff");
    }
  }, [tabParam]);

  const handleTabChange = (val: string) => {
    const newTab = val === "patient" ? "patient" : "staff";
    setActiveTab(newTab);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", newTab);
    router.replace(`/login?${params.toString()}`, { scroll: false });
  };

  // Tenant-select modal state
  const [showTenantModal, setShowTenantModal] = useState(false);
  const [tenants, setTenants] = useState<TenantSummary[]>([]);
  const [credentials, setCredentials] = useState<LoginFormValues | null>(null);
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
  const [mfaChallenge, setMfaChallenge] = useState<{
    tenantId: string;
    values: LoginFormValues;
    hasMfaPassword: boolean;
    hasBiometric: boolean;
    hasPasskey: boolean;
    webauthnOptions: WebAuthnRequestOptionsJSON | null;
  } | null>(null);
  const [mfaPasswordInput, setMfaPasswordInput] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [verifyingPasskey, setVerifyingPasskey] = useState(false);

  const [patientTenants, setPatientTenants] = useState<PatientTenantSummary[]>(
    [],
  );
  const [patientCredentials, setPatientCredentials] =
    useState<PatientLoginFormValues | null>(null);
  const [showPatientTenantModal, setShowPatientTenantModal] = useState(false);
  const [selectedPatientTenantId, setSelectedPatientTenantId] = useState<
    string | null
  >(null);

  // TanStack Query & Mutation Hooks
  const identifyMutation = useIdentifyUserMutation();
  const identifyPatientMutation = useIdentifyPatientMutation();
  const loginUserMutation = useLoginUserMutation();
  const loginPatientMutation = useLoginPatientMutation();
  const setSession = useAuthStore((state) => state.setSession);
  const account = useAuthStore((state) => state.account);

  const staffForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const patientForm = useForm<PatientLoginFormValues>({
    resolver: zodResolver(patientLoginSchema),
    defaultValues: { email: "", password: "" },
  });

  function closeTenantModal() {
    setShowTenantModal(false);
    setSelectedTenantId(null);
    // Give the close animation a beat before clearing data it's reading
    setTimeout(() => {
      setTenants([]);
      setCredentials(null);
    }, 150);
  }

  async function completeStaffLogin(
    tenantId: string,
    values: LoginFormValues,
    mfaProof?: {
      mfaCode?: string;
      mfaPassword?: string;
      mfaAssertion?: WebAuthnAssertionPayload;
    },
  ): Promise<void> {
    setSelectedTenantId(tenantId);
    loginUserMutation.mutate(
      {
        tenantId,
        email: values.email,
        password: values.password,
        ...(mfaProof?.mfaCode ? { mfaCode: mfaProof.mfaCode } : {}),
        ...(mfaProof?.mfaPassword ? { mfaPassword: mfaProof.mfaPassword } : {}),
        ...(mfaProof?.mfaAssertion
          ? { mfaAssertion: mfaProof.mfaAssertion }
          : {}),
      },
      {
        onSuccess: (session) => {
          if ("mfaRequired" in session && session.mfaRequired) {
            setSelectedTenantId(null);
            setShowTenantModal(false);
            setMfaChallenge({
              tenantId,
              values,
              hasMfaPassword: session.hasMfaPassword,
              hasBiometric: session.hasBiometric,
              hasPasskey: session.hasPasskey,
              webauthnOptions: session.webauthnOptions,
            });
            return;
          }

          const authSession = session as LoginResult;
          setMfaChallenge(null);
          setMfaCode("");
          setMfaPasswordInput("");
          if (!authSession?.user?.hasChangePassword) {
            router.push("/change-password");
            return;
          } else {
            setSession(authSession);
            setShowTenantModal(false);

            const sub = authSession.tenant?.currentSubscription;
            const hasTrialEnded = isTrialExpired(sub);

            if (hasTrialEnded) {
              toast.warning(
                "Your facility free trial has ended. Please subscribe to continue.",
              );
              router.push("/trial-expired");
            } else {
              toast.success(
                `Welcome back${authSession.user.firstName ? `, ${authSession.user.firstName}` : ""}!`,
              );
              router.push("/dashboard");
            }
          }
        },
        onError: () => {
          setSelectedTenantId(null);
        },
      },
    );
  }

  async function handlePasskeyVerify() {
    if (!mfaChallenge?.webauthnOptions) return;
    setVerifyingPasskey(true);
    try {
      const assertion = await authenticatePasskey(mfaChallenge.webauthnOptions);
      await completeStaffLogin(mfaChallenge.tenantId, mfaChallenge.values, {
        mfaAssertion: assertion,
      });
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Passkey or fingerprint verification was cancelled.",
      );
    } finally {
      setVerifyingPasskey(false);
    }
  }

  async function onStaffSubmit(values: LoginFormValues) {
    identifyMutation.mutate(values, {
      onSuccess: async (result) => {
        if (!result.tenants || result.tenants.length === 0) {
          toast.error("No active organizations found for this account.");
          return;
        }

        if (result.tenants.length === 1) {
          await completeStaffLogin(result.tenants[0].tenantId, values);
          return;
        }

        setCredentials(values);
        setTenants(result.tenants);
        setShowTenantModal(true);
      },
    });
  }

  // Patient Login Flow
  async function onPatientSubmit(values: PatientLoginFormValues) {
    identifyPatientMutation.mutate(values, {
      onSuccess: (result) => {
        setPatientCredentials(values);
        setPatientTenants(result.tenants);
        setShowPatientTenantModal(true);
      },
    });
  }

  function completePatientLogin(tenantId: string) {
    if (!patientCredentials) return;
    setSelectedPatientTenantId(tenantId);
    loginPatientMutation.mutate(
      { ...patientCredentials, tenantId },
      {
        onSuccess: () => {
          if (!account?.hasChangePassword) {
            router.push("/change-patient-password");
          } else {
            toast.success("Welcome to your Patient Portal!");
            setShowPatientTenantModal(false);
            router.push("/patient/dashboard");
          }
        },
        onError: () => setSelectedPatientTenantId(null),
      },
    );
  }

  const isSubmitting =
    identifyMutation.isPending ||
    identifyPatientMutation.isPending ||
    loginUserMutation.isPending ||
    loginPatientMutation.isPending;

  return (
    <>
      <div className="w-full max-w-md rounded-lg border bg-card p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Activity className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-semibold leading-tight">
              Sign in to VitalCore
            </h1>
            <p className="text-sm text-muted-foreground">
              Staff and patient access
            </p>
          </div>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="mt-6 w-full"
        >
          <TabsList className="grid h-10 w-full grid-cols-2 rounded-md">
            <TabsTrigger value="staff" className="text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground">
              Staff
            </TabsTrigger>
            <TabsTrigger value="patient" className="text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground">
              Patient portal
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="mt-6">
          {activeTab === "staff" && (
            <>
              <form
                className="space-y-4"
                onSubmit={staffForm.handleSubmit(onStaffSubmit)}
                noValidate
              >
                <div className="space-y-1.5">
                  <Label htmlFor="staff-email" className="text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground">
                    Work email
                  </Label>
                  <Input
                    id="staff-email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@hospital.com"
                    className="h-10"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(staffForm.formState.errors.email)}
                    {...staffForm.register("email")}
                  />
                  {staffForm.formState.errors.email && (
                    <p className="text-xs text-destructive">
                      {staffForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="staff-password"
                      className="text-sm font-medium"
                    >
                      Password
                    </Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <PasswordInput
                    id="staff-password"
                    autoComplete="current-password"
                    className="h-10"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(staffForm.formState.errors.password)}
                    {...staffForm.register("password")}
                  />
                  {staffForm.formState.errors.password && (
                    <p className="text-xs text-destructive">
                      {staffForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="h-10 w-full"
                  loading={isSubmitting}
                >
                  {isSubmitting ? "Signing in…" : "Sign in"}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                New facility?{" "}
                <Link
                  href="/signup"
                  className="font-medium text-primary hover:underline"
                >
                  Create an organization
                </Link>
              </p>
            </>
          )}

          {activeTab === "patient" && (
            <form
              className="space-y-4"
              onSubmit={patientForm.handleSubmit(onPatientSubmit)}
              noValidate
            >
              <p className="rounded-md border bg-muted/50 p-3 text-sm text-muted-foreground">
                Enter your portal email and password. You will then choose from
                the hospitals and clinics where you are registered.
              </p>

              <div className="space-y-1.5">
                <Label htmlFor="patient-email" className="text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground">
                  Portal email
                </Label>
                <Input
                  id="patient-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="h-10"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(patientForm.formState.errors.email)}
                  {...patientForm.register("email")}
                />
                {patientForm.formState.errors.email && (
                  <p className="text-xs text-destructive">
                    {patientForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="patient-password"
                  className="text-sm font-medium"
                >
                  Password
                </Label>
                <PasswordInput
                  id="patient-password"
                  autoComplete="current-password"
                  className="h-10"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(patientForm.formState.errors.password)}
                  {...patientForm.register("password")}
                />
                {patientForm.formState.errors.password && (
                  <p className="text-xs text-destructive">
                    {patientForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="h-10 w-full"
                loading={isSubmitting}
              >
                {isSubmitting ? "Verifying…" : "Continue"}
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* Tenant select — shown when /identify returns more than one tenant */}
      <Dialog
        open={showTenantModal}
        onOpenChange={(open) => {
          if (!open && !loginUserMutation.isPending) closeTenantModal();
        }}
      >
        <DialogContent className="rounded-lg sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Select an organization
            </DialogTitle>
            <DialogDescription className="text-sm">
              Your account belongs to more than one organization. Choose which
              one to sign in to.
            </DialogDescription>
          </DialogHeader>

          <ul className="max-h-80 space-y-2 overflow-y-auto">
            {tenants.map((t) => {
              const isThisSubmitting =
                loginUserMutation.isPending && selectedTenantId === t.tenantId;

              return (
                <li key={t.membershipId}>
                  <button
                    type="button"
                    disabled={loginUserMutation.isPending}
                    onClick={() =>
                      credentials && completeStaffLogin(t.tenantId, credentials)
                    }
                    className="flex min-h-14 w-full items-center gap-3 rounded-md border bg-card p-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                      <Building2 className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {t.tenantName}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {t.role.length > 0
                          ? t.role.map((r) => r.role.name).join(", ")
                          : "No role assigned"}
                      </span>
                    </span>
                    {isThisSubmitting ? (
                      <span className="text-xs text-muted-foreground">
                        Signing in…
                      </span>
                    ) : (
                      <ChevronRight
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="h-10"
              disabled={loginUserMutation.isPending}
              onClick={closeTenantModal}
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MFA verification modal */}
      <Dialog
        open={Boolean(mfaChallenge)}
        onOpenChange={(open) => {
          if (!open && !loginUserMutation.isPending) {
            setMfaChallenge(null);
            setMfaCode("");
          }
        }}
      >
        <DialogContent className="sm:max-w-md shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Two-factor authentication
            </DialogTitle>
            <DialogDescription className="text-sm">
              Verify your sign-in using your fingerprint, saved passkey, or
              security password.
            </DialogDescription>
          </DialogHeader>

            <div className="space-y-4">
              {mfaChallenge?.webauthnOptions && (
                <div className="space-y-2">
                  <Button
                    type="button"
                    className="w-full gap-2"
                    loading={verifyingPasskey || loginUserMutation.isPending}
                    onClick={() => void handlePasskeyVerify()}
                  >
                    {!(verifyingPasskey || loginUserMutation.isPending) && (
                      <Fingerprint className="h-4 w-4" />
                    )}
                    {verifyingPasskey
                      ? "Waiting for device..."
                      : mfaChallenge.hasBiometric
                        ? "Verify with Fingerprint / Face ID"
                        : "Verify with Saved Passkey"}
                  </Button>
                </div>
              )}

              {mfaChallenge?.hasMfaPassword && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!mfaChallenge || !mfaPasswordInput.trim()) return;
                    void completeStaffLogin(
                      mfaChallenge.tenantId,
                      mfaChallenge.values,
                      { mfaPassword: mfaPasswordInput.trim() },
                    );
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="loginMfaPassword">Security password / PIN</Label>
                    <Input
                      id="loginMfaPassword"
                      type="password"
                      value={mfaPasswordInput}
                      onChange={(e) => setMfaPasswordInput(e.target.value)}
                      placeholder="Enter your MFA password"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    loading={loginUserMutation.isPending}
                    disabled={!mfaPasswordInput.trim()}
                  >
                    {loginUserMutation.isPending
                      ? "Verifying..."
                      : "Verify & sign in"}
                  </Button>
                </form>
              )}

              {!mfaChallenge?.webauthnOptions && !mfaChallenge?.hasMfaPassword && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!mfaChallenge || !mfaCode.trim()) return;
                    void completeStaffLogin(
                      mfaChallenge.tenantId,
                      mfaChallenge.values,
                      { mfaCode: mfaCode.trim() },
                    );
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="loginMfaCode">Verification code</Label>
                    <Input
                      id="loginMfaCode"
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      placeholder="123456"
                      autoComplete="one-time-code"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    loading={loginUserMutation.isPending}
                    disabled={!mfaCode.trim()}
                  >
                    {loginUserMutation.isPending
                      ? "Verifying..."
                      : "Verify & sign in"}
                  </Button>
                </form>
              )}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={loginUserMutation.isPending || verifyingPasskey}
                  onClick={() => {
                    setMfaChallenge(null);
                    setMfaCode("");
                    setMfaPasswordInput("");
                  }}
                >
                  Cancel
                </Button>
              </DialogFooter>
            </div>
        </DialogContent>
      </Dialog>

      {/* Patient hospital select */}
      <Dialog
        open={showPatientTenantModal}
        onOpenChange={(open) => {
          if (!open && !loginPatientMutation.isPending) {
            setShowPatientTenantModal(false);
            setSelectedPatientTenantId(null);
            setPatientTenants([]);
            setPatientCredentials(null);
          }
        }}
      >
        <DialogContent className="rounded-lg sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Select your hospital or clinic
            </DialogTitle>
            <DialogDescription className="text-sm">
              Your credentials are verified. Choose the portal you want to
              open.
            </DialogDescription>
          </DialogHeader>

          <ul className="max-h-80 space-y-2 overflow-y-auto">
            {patientTenants.map((tenant) => {
              const isThisSubmitting =
                loginPatientMutation.isPending &&
                selectedPatientTenantId === tenant.tenantId;
              return (
                <li key={tenant.tenantId}>
                  <button
                    type="button"
                    disabled={loginPatientMutation.isPending}
                    onClick={() => completePatientLogin(tenant.tenantId)}
                    className="flex min-h-14 w-full items-center gap-3 rounded-md border bg-card p-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                      <Building2 className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {tenant.tenantName}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {tenant.patientName} ·{" "}
                        <span className="font-mono">
                          MRN {tenant.medicalRecordNo}
                        </span>
                      </span>
                    </span>
                    {isThisSubmitting ? (
                      <span className="text-xs text-muted-foreground">
                        Signing in…
                      </span>
                    ) : (
                      <ChevronRight
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="h-10"
              disabled={loginPatientMutation.isPending}
              onClick={() => setShowPatientTenantModal(false)}
            >
              Use different credentials
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}