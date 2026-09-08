"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Activity,
  Building2,
  HeartHandshake,
  Lock,
  Search,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";

import { PublicTenant, TenantSummary } from "@/lib/api/auth";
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
import { usePublicTenantsQuery } from "@/hooks/query";
import {
  useIdentifyUserMutation,
  useLoginPatientMutation,
  useLoginUserMutation,
} from "@/hooks/mutation";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const defaultTab =
    searchParams.get("tab") === "patient" ? "patient" : "staff";

  const [activeTab, setActiveTab] = useState<"staff" | "patient">(
    defaultTab as any,
  );

  // Tenant-select modal state
  const [showTenantModal, setShowTenantModal] = useState(false);
  const [tenants, setTenants] = useState<TenantSummary[]>([]);
  const [credentials, setCredentials] = useState<LoginFormValues | null>(null);
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);

  const [tenantSearch, setTenantSearch] = useState("");

  // TanStack Query & Mutation Hooks
  const { data: publicTenants = [], isLoading: loadingTenants } =
    usePublicTenantsQuery();
  const identifyMutation = useIdentifyUserMutation();
  const loginUserMutation = useLoginUserMutation();
  const loginPatientMutation = useLoginPatientMutation();
  const setSession = useAuthStore((state) => state.setSession);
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
      tenantId: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (publicTenants.length > 0 && !patientForm.getValues("tenantId")) {
      patientForm.setValue("tenantId", publicTenants[0].id);
    }
  }, [publicTenants, patientForm]);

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
          toast.success(
            `Welcome back${session.user.firstName ? `, ${session.user.firstName}` : ""}!`,
          );

          setSession(session);
          setShowTenantModal(false);
          router.push("/dashboard");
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
    loginPatientMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Welcome to your Patient Portal!");
        router.push("/patient/dashboard");
      },
    });
  }

  const filteredPublicTenants = publicTenants.filter(
    (t) =>
      t.name.toLowerCase().includes(tenantSearch.toLowerCase()) ||
      t.slug.toLowerCase().includes(tenantSearch.toLowerCase()),
  );

  const isSubmitting =
    identifyMutation.isPending ||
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
              onValueChange={(val) => setActiveTab(val as any)}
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
              {/* Hospital / Clinic Picker */}
              <div className="space-y-1.5">
                <Label htmlFor="tenantId">Select Your Hospital or Clinic</Label>
                {loadingTenants ? (
                  <div className="h-10 rounded-xl border border-border/60 bg-muted/40 animate-pulse" />
                ) : publicTenants.length === 0 ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-200">
                    No public clinics currently listed. Please contact your
                    healthcare provider.
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                      <Input
                        placeholder="Search clinic name..."
                        className="pl-8 text-xs h-8 rounded-lg bg-background/60"
                        value={tenantSearch}
                        onChange={(e) => setTenantSearch(e.target.value)}
                      />
                    </div>
                    <select
                      id="tenantId"
                      className="w-full h-10 rounded-xl border border-input bg-background/60 px-3 py-2 text-xs shadow-xs focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                      disabled={isSubmitting}
                      {...patientForm.register("tenantId")}
                    >
                      {filteredPublicTenants.map((tenant) => (
                        <option key={tenant.id} value={tenant.id}>
                          {tenant.name} ({tenant.slug})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {patientForm.formState.errors.tenantId && (
                  <p className="text-xs text-destructive">
                    {patientForm.formState.errors.tenantId.message}
                  </p>
                )}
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
                disabled={isSubmitting || publicTenants.length === 0}
              >
                {isSubmitting
                  ? "Accessing portal..."
                  : "Sign in to Patient Portal"}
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
                        Role: {t.role}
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
    </>
  );
}
