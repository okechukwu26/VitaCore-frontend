"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Activity,
  Building2,
  HeartHandshake,
  Lock,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";

import { PatientTenantSummary, TenantSummary } from "@/lib/api/auth";
import {
  LoginFormValues,
  loginSchema,
  PatientLoginFormValues,
  patientLoginSchema,
} from "@/lib/validations/auth";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  const user = useAuthStore((state) => state.user);
  const staffForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const patientForm = useForm<PatientLoginFormValues>({
    resolver: zodResolver(patientLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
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
  ): Promise<void> {
    setSelectedTenantId(tenantId);
    loginUserMutation.mutate(
      {
        tenantId,
        email: values.email,
        password: values.password,
      },
      {
        onSuccess: (session) => {
          console.log({ user, session });
          if (!session?.user?.hasChangePassword) {
            router.push("/change-password");
            return;
          } else {
            toast.success(
              `Welcome back${session.user.firstName ? `, ${session.user.firstName}` : ""}!`,
            );

            setSession(session);
            setShowTenantModal(false);
            router.push("/dashboard");
          }
        },
        onError: () => {
          setSelectedTenantId(null);
        },
      },
    );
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
      <Card className="w-full max-w-md border-border/80 bg-card/80 shadow-2xl backdrop-blur-xl rounded-2xl glow-cyan">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-600 via-teal-500 to-emerald-400 text-white shadow-md">
            <Activity className="size-5" />
          </div>
          <CardTitle className="text-2xl font-extrabold tracking-tight">
            VitalCore Portal
          </CardTitle>
          <CardDescription className="text-xs">
            Unified authentication gateway for clinical staff and patient portal
          </CardDescription>

          {/* Staff / Patient Dual Tab Switcher */}
          <div className="mt-4">
            <Tabs
              value={activeTab}
              onValueChange={handleTabChange}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 rounded-xl bg-muted/60 p-1">
                <TabsTrigger
                  value="staff"
                  className="rounded-lg text-xs font-semibold data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
                >
                  <ShieldCheck className="size-3.5 mr-1.5" />
                  Staff Login
                </TabsTrigger>
                <TabsTrigger
                  value="patient"
                  className="rounded-lg text-xs font-semibold data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
                >
                  <HeartHandshake className="size-3.5 mr-1.5" />
                  Patient Portal
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {/* ========================================================================= */}
          {/* STAFF LOGIN VIEW */}
          {/* ========================================================================= */}
          {activeTab === "staff" && (
            <>
              <form
                className="space-y-4"
                onSubmit={staffForm.handleSubmit(onStaffSubmit)}
              >
                <div className="space-y-1.5">
                  <Label htmlFor="staff-email">Work Email</Label>
                  <Input
                    id="staff-email"
                    type="email"
                    autoComplete="email"
                    placeholder="doctor@hospital.com"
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
                    <Label htmlFor="staff-password">Password</Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <PasswordInput
                    id="staff-password"
                    autoComplete="current-password"
                    placeholder="Enter your account password"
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
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-sky-600 via-teal-600 to-emerald-600 text-white font-semibold shadow-md hover:shadow-lg mt-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Verifying..." : "Sign in to Staff Workspace"}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs text-muted-foreground">
                Need to register a new clinic?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-primary hover:underline"
                >
                  Create organization
                </Link>
              </p>
            </>
          )}

          {/* ========================================================================= */}
          {/* PATIENT PORTAL LOGIN VIEW */}
          {/* ========================================================================= */}
          {activeTab === "patient" && (
            <form
              className="space-y-4"
              onSubmit={patientForm.handleSubmit(onPatientSubmit)}
            >
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-muted-foreground">
                Enter your portal email and password first. We&apos;ll then show
                only the hospitals and clinics where you are registered.
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="patient-email">Patient Portal Email</Label>
                <Input
                  id="patient-email"
                  type="email"
                  autoComplete="email"
                  placeholder="patient@example.com"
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
                <div className="flex items-center justify-between">
                  <Label htmlFor="patient-password">Portal Password</Label>
                </div>
                <PasswordInput
                  id="patient-password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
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
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white font-semibold shadow-md hover:shadow-lg mt-4"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Verifying credentials..." : "Continue"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {/* ========================================================================= */}
      {/* TENANT SELECT MODAL — shown when /identify returns >1 tenant */}
      {/* ========================================================================= */}
      <Dialog
        open={showTenantModal}
        onOpenChange={(open) => {
          if (!open && !loginUserMutation.isPending) closeTenantModal();
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Building2 className="size-4 text-primary" />
              Select an Organization
            </DialogTitle>
            <DialogDescription className="text-xs">
              Your account has access to multiple organizations. Choose which
              one you'd like to sign in to.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
            {tenants.map((t) => {
              const isThisSubmitting =
                loginUserMutation.isPending && selectedTenantId === t.tenantId;

              return (
                <button
                  key={t.membershipId}
                  type="button"
                  disabled={loginUserMutation.isPending}
                  onClick={() =>
                    credentials && completeStaffLogin(t.tenantId, credentials)
                  }
                  className="w-full flex items-center justify-between p-3.5 rounded-xl border border-border/80 bg-background/60 hover:bg-muted/60 hover:border-primary/50 transition-all text-left group disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      <Building2 className="size-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs text-foreground">
                        {t.tenantName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Role{t.role.length > 1 ? "s" : ""}:{" "}
                        {t.role.length > 0
                          ? t.role.map((r) => r.role.name).join(", ")
                          : "—"}
                      </p>
                    </div>
                  </div>
                  {isThisSubmitting && (
                    <span className="text-[11px] text-muted-foreground">
                      Signing in…
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="ghost"
            className="w-full text-xs"
            disabled={loginUserMutation.isPending}
            onClick={closeTenantModal}
          >
            Cancel
          </Button>
        </DialogContent>
      </Dialog>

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
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <HeartHandshake className="size-4 text-emerald-600" />
              Select your hospital or clinic
            </DialogTitle>
            <DialogDescription className="text-xs">
              Your credentials are verified. Choose the patient portal you want
              to open.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
            {patientTenants.map((tenant) => {
              const isThisSubmitting =
                loginPatientMutation.isPending &&
                selectedPatientTenantId === tenant.tenantId;
              return (
                <button
                  key={tenant.tenantId}
                  type="button"
                  disabled={loginPatientMutation.isPending}
                  onClick={() => completePatientLogin(tenant.tenantId)}
                  className="w-full flex items-center justify-between p-3.5 rounded-xl border border-border/80 bg-background/60 hover:bg-muted/60 hover:border-emerald-500/50 transition-all text-left group disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      <Building2 className="size-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs text-foreground">
                        {tenant.tenantName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {tenant.patientName} • MRN: {tenant.medicalRecordNo}
                      </p>
                    </div>
                  </div>
                  {isThisSubmitting && (
                    <span className="text-[11px] text-muted-foreground">
                      Signing in…
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="ghost"
            className="w-full text-xs"
            disabled={loginPatientMutation.isPending}
            onClick={() => setShowPatientTenantModal(false)}
          >
            Use different credentials
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
