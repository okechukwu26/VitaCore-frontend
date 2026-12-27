"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  HelpCircle,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { getSafeHttpUrl } from "@/lib/safe-url";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useAuthStore } from "@/stores/auth-store";
import { usePlansQuery } from "@/hooks/query/plan";
import { useGetCurrentSubscription } from "@/hooks/query/subscription";
import { useInitializeSubscriptionMutation } from "@/hooks/mutation/payment";
import {
  isTrialExpired,
  formatTrialDate,
  getTrialDaysRemaining,
} from "@/lib/subscription-utils";
import type { SubscriptionPlan, PlanPrice } from "@/lib/api/plans";
import {
  PAYMENT_PROVIDER_CONFIG,
  type PaymentProvider,
} from "@/lib/api/payment";

const CURRENCY_SYMBOLS: Record<string, string> = {
  NGN: "₦",
  USD: "$",
  EUR: "€",
  GBP: "£",
  CAD: "CA$",
  AUD: "AU$",
  ZAR: "R",
  GHS: "GH₵",
  KES: "KSh ",
};

const PROVIDER_INFO: Record<
  PaymentProvider,
  { name: string; tag: string; description: string; badge?: string }
> = {
  PAYSTACK: {
    name: "Paystack",
    tag: "Cards, Bank Transfer, USSD",
    description: "Instant processing with Nigerian & African debit/credit cards.",
    badge: "Recommended for NGN",
  },
  FLUTTERWAVE: {
    name: "Flutterwave",
    tag: "Cards, Mobile Money, M-Pesa",
    description: "Supports multi-currency African cards, transfers, and mobile money.",
  },
  STRIPE: {
    name: "Stripe",
    tag: "International Visa, Mastercard, AMEX",
    description: "Secure global payment processing for international medical facilities.",
  },
};

const LIMIT_DISPLAY_LABELS: Record<string, string> = {
  MAX_STAFF: "Staff Accounts",
  MAX_LOCATIONS: "Facility Locations",
  MAX_PATIENTS: "Patient Records",
  MAX_APPOINTMENTS_PER_MONTH: "Appointments / Month",
  MAX_STORAGE_GB: "Encrypted Storage (GB)",
  MAX_DEPARTMENTS: "Clinical Departments",
};

export function TrialExpiredView() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Auth State
  const accessToken = useAuthStore((state) => state.accessToken);
  const account = useAuthStore((state) => state.account);
  const patient = useAuthStore((state) => state.patient);
  const user = useAuthStore((state) => state.user);
  const tenant = useAuthStore((state) => state.tenant);
  const isOwner = useAuthStore((state) => state.isOwner());
  const isOwnerOrAdmin = useAuthStore((state) => state.isOwnerOrAdmin());
  const clearSession = useAuthStore((state) => state.clearSession);
  const getDisplayRoleLabel = useAuthStore((state) => state.getDisplayRoleLabel);

  const isPatientSession = Boolean(account || patient);
  const authenticated = Boolean(accessToken);

  // Queries
  const { data: plansData, isLoading: isLoadingPlans } = usePlansQuery();
  const { data: currentSub, isLoading: isLoadingSub } = useGetCurrentSubscription({
    enabled: Boolean(mounted && authenticated && !isPatientSession),
  });

  // Local Form / Selection State
  const [interval, setInterval] = useState<"MONTH" | "YEAR">("MONTH");
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>("PAYSTACK");
  const [billingEmail, setBillingEmail] = useState<string>("");

  const initializePaymentMutation = useInitializeSubscriptionMutation();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pre-fill email and detect default plan
  useEffect(() => {
    if (user?.email && !billingEmail) {
      setBillingEmail(user.email);
    }
  }, [user, billingEmail]);

  // Set default provider based on facility currency (fallback to enabled provider)
  useEffect(() => {
    const cur = tenant?.defaultCurrency || "NGN";
    if (
      (cur === "USD" || cur === "EUR" || cur === "GBP") &&
      PAYMENT_PROVIDER_CONFIG.STRIPE.enabled
    ) {
      setSelectedProvider("STRIPE");
    } else {
      setSelectedProvider("PAYSTACK");
    }
  }, [tenant]);

  // Guard routing checks
  useEffect(() => {
    if (!mounted) return;

    if (!authenticated) {
      router.replace("/login?tab=staff");
      return;
    }

    if (isPatientSession) {
      // Patients never belong on the staff billing page
      router.replace("/patient/dashboard");
      return;
    }
  }, [mounted, authenticated, isPatientSession, router]);

  // Set initial selected plan to trialed plan or middle tier
  useEffect(() => {
    if (!selectedPlanId && plansData && plansData.length > 0) {
      const trialedTier = currentSub?.plan?.tier;
      const matched = plansData.find((p) => p.tier === trialedTier);
      if (matched) {
        setSelectedPlanId(matched.id);
      } else {
        // Fallback to STANDARD or first active plan
        const standard = plansData.find((p) => p.tier === "STANDARD");
        setSelectedPlanId(standard ? standard.id : plansData[0].id);
      }
    }
  }, [plansData, currentSub, selectedPlanId]);

  function handleSignOut() {
    clearSession();
    toast.success("Signed out successfully");
    router.push("/login?tab=staff");
  }

  // Determine active plan prices
  const activePlans = (plansData || []).filter((p) => p.isActive);
  const selectedPlan = activePlans.find((p) => p.id === selectedPlanId) || activePlans[0];

  const targetCurrency = tenant?.defaultCurrency || "NGN";
  const currencySymbol = CURRENCY_SYMBOLS[targetCurrency] || `${targetCurrency} `;

  // Find price for selected plan
  function getPlanPrice(plan?: SubscriptionPlan): PlanPrice | undefined {
    if (!plan || !plan.prices) return undefined;
    return (
      plan.prices.find(
        (p) => p.currency === targetCurrency && p.interval === interval && p.isActive,
      ) ||
      plan.prices.find((p) => p.interval === interval && p.isActive) ||
      plan.prices[0]
    );
  }

  const selectedPrice = getPlanPrice(selectedPlan);

  function formatAmount(price?: PlanPrice): string {
    if (!price) return "—";
    // Amount is stored in minor units (e.g. kobo or cents)
    const major = price.amount / 100;
    return major.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  // Checkout submission
  async function handleCheckout() {
    if (!isOwnerOrAdmin) {
      toast.error(
        "Only the facility owner or an administrator can authorize subscription payments.",
      );
      return;
    }

    if (!selectedPlan || !selectedPrice) {
      toast.error("Please select a subscription plan with valid pricing.");
      return;
    }

    if (!billingEmail || !billingEmail.includes("@")) {
      toast.error("Please provide a valid billing email address.");
      return;
    }

    const callbackUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/subscription/callback`
        : undefined;

    initializePaymentMutation.mutate(
      {
        planId: selectedPlan.id,
        planPriceId: selectedPrice.id,
        provider: selectedProvider,
        email: billingEmail.trim(),
        convertNow: true,
        callbackUrl,
      },
      {
        onSuccess: (data) => {
          const safeUrl = getSafeHttpUrl(data.authorizationUrl);
          if (safeUrl) {
            toast.success("Redirecting to secure payment checkout...");
            window.location.href = safeUrl;
          } else if (data.authorizationUrl) {
            toast.error("Invalid payment checkout URL received.");
          } else {
            toast.info(data.message || "Subscription plan updated successfully.");
            router.push("/dashboard");
          }
        },
        onError: (err: any) => {
          const msg =
            err.response?.data?.message ||
            err.message ||
            "Unable to initialize payment transaction. Please try another provider or contact support.";
          toast.error(msg);
        },
      },
    );
  }

  const trialDateString =
    currentSub?.trialEndsAt || tenant?.currentSubscription?.trialEndsAt;
  const trialEndDateFormatted = formatTrialDate(trialDateString);
  const isActuallyExpired =
    isTrialExpired(currentSub) || isTrialExpired(tenant?.currentSubscription);

  if (!mounted || !authenticated || isPatientSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-xs">Preparing VitalCore billing environment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-radial from-background via-background to-muted/20 text-foreground flex flex-col selection:bg-accent">
      {/* Top Facility Bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm sm:text-base text-foreground">
                  {tenant?.name ?? "VitalCore Facility"}
                </span>
                <Badge
                  variant="outline"
                  className="bg-warning-subtle text-warning dark:text-warning border-warning text-xs font-bold"
                >
                  <Clock className="size-2.5 mr-1" />
                  Trial Concluded
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {user ? `${user.firstName} ${user.lastName}` : "Staff"}{" "}
                <span className="opacity-60">•</span> {getDisplayRoleLabel()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="mailto:billing@vitalcore.health?subject=Enterprise%20Subscription%20Inquiry"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg border border-border hover:bg-muted/50"
            >
              <Mail className="size-3.5" />
              Contact Billing
            </a>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="text-xs text-destructive dark:text-destructive hover:text-destructive hover:bg-destructive-subtle font-semibold rounded-lg"
            >
              <LogOut className="size-3.5 mr-1" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Notice Banner */}
        <section className="relative overflow-hidden rounded-lg border border-warning bg-primary p-6 sm:p-8 shadow-lg mb-10">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 size-60 rounded-full bg-primary blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-warning bg-warning-subtle px-3 py-1 text-xs font-bold text-warning dark:text-warning mb-3">
                <ShieldAlert className="size-3.5" />
                <span>14-Day Free Trial Period Concluded</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-foreground">
                Activate Your Facility Subscription to Resume Full Clinical Access
              </h1>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
                Your trial ended on{" "}
                <span className="font-semibold text-foreground">
                  {trialEndDateFormatted}
                </span>
                . Your clinical records, patient files, appointments, and inventory
                are safe, encrypted, and preserved. Choose a plan to restore access
                for your entire healthcare team.
              </p>
            </div>

            {/* Quick Status Pill */}
            <div className="shrink-0 flex flex-col items-start md:items-end gap-1.5 bg-card border border-border px-4 py-3 rounded-lg shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <Building2 className="size-3.5 text-primary" />
                <span>Facility Status</span>
              </div>
              <span className="text-sm font-bold text-warning dark:text-warning">
                Action Required
              </span>
              <span className="text-xs text-muted-foreground">
                All records encrypted & safe
              </span>
            </div>
          </div>

          {/* Non-Admin Staff Notice */}
          {!isOwnerOrAdmin && (
            <div className="mt-6 rounded-lg border border-info bg-info-subtle p-4 text-xs sm:text-sm text-info dark:text-info flex items-start gap-3">
              <Shield className="size-5 shrink-0 text-info dark:text-info mt-0.5" />
              <div>
                <p className="font-semibold">
                  Administrator or Facility Owner Authorization Required
                </p>
                <p className="mt-0.5 text-info dark:text-info text-xs">
                  You are currently signed in as a staff member ({getDisplayRoleLabel()}).
                  Only the facility owner or an administrator can authorize payments.
                  Please notify your hospital director or switch to an authorized
                  account.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Plan Interval Switcher */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Select Your Facility Tier
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Transparent, all-inclusive pricing designed for clinical practices of every scale.
            </p>
          </div>

          {/* Monthly / Annual Toggle */}
          <div className="flex items-center rounded-lg bg-muted p-1 border border-border">
            <button
              type="button"
              onClick={() => setInterval("MONTH")}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all ${
                interval === "MONTH"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setInterval("YEAR")}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
                interval === "YEAR"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>Annual Billing</span>
              <span className="rounded-full bg-success-subtle text-success dark:text-success px-2 py-0.5 text-xs font-semibold">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 mb-12">
          {isLoadingPlans ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-96 rounded-lg border border-border bg-card p-6 animate-pulse"
              />
            ))
          ) : activePlans.length === 0 ? (
            <div className="col-span-full rounded-lg border border-border p-8 text-center text-muted-foreground">
              No subscription plans currently available for {targetCurrency}. Please
              contact sales at billing@vitalcore.health.
            </div>
          ) : (
            activePlans.map((plan) => {
              const price = getPlanPrice(plan);
              const isSelected = selectedPlanId === plan.id;
              const isTrialedTier = currentSub?.plan?.tier === plan.tier;
              const isPopular = plan.tier === "STANDARD" || plan.tier === "PROFESSIONAL";

              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`group relative flex flex-col justify-between rounded-lg border transition-all duration-300 cursor-pointer overflow-hidden ${
                    isSelected
                      ? "border-primary bg-card shadow-lg -translate-y-1"
                      : "border-border bg-card hover:border-primary hover:bg-card"
                  }`}
                >
                  {/* Card Highlights */}
                  {isPopular && (
                    <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-xl shadow-xs">
                      Popular Choice
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold tracking-wider uppercase text-primary">
                        {plan.tier}
                      </span>
                      {isTrialedTier && (
                        <Badge
                          variant="outline"
                          className="bg-warning-subtle text-warning dark:text-warning border-warning text-xs font-semibold"
                        >
                          Trialed Tier
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-xl font-semibold text-foreground tracking-tight">
                      {plan.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2 min-h-[32px]">
                      {plan.description || "Comprehensive clinical management."}
                    </p>

                    {/* Price Display */}
                    <div className="mt-5 pb-5 border-b border-border">
                      {price ? (
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm font-bold text-foreground">
                            {currencySymbol}
                          </span>
                          <span className="text-3xl font-semibold tracking-tight text-foreground">
                            {formatAmount(price)}
                          </span>
                          <span className="text-xs text-muted-foreground font-medium">
                            / {interval === "MONTH" ? "mo" : "yr"}
                          </span>
                        </div>
                      ) : (
                        <div className="text-lg font-bold text-muted-foreground">
                          Custom Pricing
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {interval === "YEAR"
                          ? "Billed annually • 2 months free"
                          : "Billed monthly • Cancel anytime"}
                      </p>
                    </div>

                    {/* Limits & Feature Highlights */}
                    <div className="mt-5 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Plan Capacity & Limits
                      </p>
                      <ul className="space-y-2 text-xs">
                        {plan.limits?.slice(0, 4).map((lim) => (
                          <li
                            key={lim.key}
                            className="flex items-center justify-between text-muted-foreground"
                          >
                            <span>{LIMIT_DISPLAY_LABELS[lim.key] || lim.key}</span>
                            <span className="font-bold text-foreground">
                              {lim.value === null ? "Unlimited" : lim.value.toLocaleString()}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-3 border-t border-border">
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                          Key Features
                        </p>
                        <ul className="space-y-1.5 text-xs">
                          {plan.features
                            ?.filter((f) => f.enabled)
                            .slice(0, 4)
                            .map((f) => (
                              <li
                                key={f.key}
                                className="flex items-center gap-2 text-foreground font-medium"
                              >
                                <Check className="size-3.5 text-success shrink-0" />
                                <span className="truncate">
                                  {f.key.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}
                                </span>
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 pt-0">
                    <Button
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      className={`w-full rounded-lg font-bold text-xs h-10 transition-all ${
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-accent hover:text-primary"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 className="size-4 mr-1.5" />
                          Selected Plan
                        </>
                      ) : (
                        "Select Plan"
                      )}
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Checkout & Payment Configuration Panel */}
        <section className="rounded-lg border border-border bg-card p-6 sm:p-8 shadow-lg mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Payment Gateway & Details */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground flex items-center gap-2">
                  <CreditCard className="size-5 text-primary" />
                  Payment Method & Billing Information
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Select your preferred payment gateway. Transaction confirmation instantly
                  reactivates your clinical workspace.
                </p>
              </div>

              {/* Provider Radio Cards */}
              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Select Gateway
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(["PAYSTACK", "FLUTTERWAVE", "STRIPE"] as PaymentProvider[]).map((prov) => {
                    const info = PROVIDER_INFO[prov];
                    const config = PAYMENT_PROVIDER_CONFIG[prov];
                    const isDisabled = !config.enabled;
                    const isPicked = !isDisabled && selectedProvider === prov;

                    return (
                      <div
                        key={prov}
                        aria-disabled={isDisabled}
                        onClick={() => {
                          if (!isDisabled) setSelectedProvider(prov);
                        }}
                        className={`rounded-lg border p-4 transition-all ${
                          isDisabled
                            ? "cursor-not-allowed border-border bg-muted/40 opacity-60"
                            : isPicked
                              ? "cursor-pointer border-primary bg-accent ring-1 ring-primary shadow-xs"
                              : "cursor-pointer border-border hover:border-primary bg-card"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-semibold text-sm text-foreground">
                            {info.name}
                          </span>
                          <div
                            className={`size-4 rounded-full border flex items-center justify-center ${
                              isPicked
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-muted-foreground/30"
                            }`}
                          >
                            {isPicked && <div className="size-1.5 rounded-full bg-white" />}
                          </div>
                        </div>
                        <p className="text-xs font-medium text-primary line-clamp-1">
                          {info.tag}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {info.description}
                        </p>
                        {isDisabled ? (
                          <span className="mt-2 inline-block rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                            {config.disabledReason ?? "Coming soon"}
                          </span>
                        ) : (
                          info.badge &&
                          targetCurrency === "NGN" && (
                            <span className="mt-2 inline-block rounded-md bg-success-subtle px-1.5 py-0.5 text-xs font-bold text-success dark:text-success">
                              {info.badge}
                            </span>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Billing Email Input */}
              <div className="space-y-2 max-w-md">
                <Label htmlFor="billing-email" className="text-xs font-bold text-foreground">
                  Billing & Receipt Email
                </Label>
                <div className="relative">
                  <Input
                    id="billing-email"
                    type="email"
                    value={billingEmail}
                    onChange={(e) => setBillingEmail(e.target.value)}
                    placeholder="finance@facility.com"
                    className="rounded-lg h-11 pl-9 text-xs sm:text-sm bg-background border-border"
                  />
                  <Mail className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">
                  Official invoices, VAT receipts, and gateway confirmations will be dispatched here.
                </p>
              </div>

              {/* Security & Regulatory Seals */}
              <div className="pt-4 border-t border-border flex flex-wrap items-center gap-6 text-xs text-muted-foreground font-medium">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-success" />
                  <span>256-bit TLS Encrypted Checkout</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="size-4 text-primary" />
                  <span>Instant Clinical Reactivation</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="size-4 text-muted-foreground" />
                  <span>HIPAA & NDPR Aligned</span>
                </div>
              </div>
            </div>

            {/* Right: Order Summary Card */}
            <div className="lg:col-span-5 bg-muted border border-border rounded-lg p-6 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
                  Subscription Summary
                </h4>

                <div className="space-y-3 pb-4 border-b border-border text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Facility</span>
                    <span className="font-bold text-foreground">{tenant?.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Plan Selected</span>
                    <span className="font-bold text-foreground">
                      {selectedPlan?.name || "Professional"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Billing Cycle</span>
                    <span className="font-semibold text-foreground">
                      {interval === "MONTH" ? "Monthly" : "Annual (Prepaid)"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Payment Provider</span>
                    <span className="font-semibold text-foreground">
                      {PROVIDER_INFO[selectedProvider].name}
                    </span>
                  </div>
                </div>

                {/* Total Due */}
                <div className="py-4 border-b border-border flex items-baseline justify-between">
                  <span className="text-sm font-bold text-foreground">Total Payable Now</span>
                  <div className="text-right">
                    <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                      {currencySymbol}
                      {formatAmount(selectedPrice)}
                    </span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Includes all facility clinical features
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                  Upon clicking below, you will be redirected to the secure{" "}
                  {PROVIDER_INFO[selectedProvider].name} payment gateway. Once verified,
                  your workspace lock is immediately lifted and all staff sessions
                  can access the dashboard.
                </p>
              </div>

              {/* Checkout Action */}
              <div className="mt-6 pt-2">
                <Button
                  type="button"
                  size="lg"
                  disabled={
                    !isOwnerOrAdmin ||
                    initializePaymentMutation.isPending ||
                    !selectedPrice
                  }
                  onClick={handleCheckout}
                  className="w-full h-12 rounded-lg text-sm font-semibold bg-primary text-primary-foreground shadow-lg transition-all"
                >
                  {initializePaymentMutation.isPending ? (
                    <>
                      <RefreshCw className="size-4 mr-2 animate-spin" />
                      Connecting to {PROVIDER_INFO[selectedProvider].name}...
                    </>
                  ) : (
                    <>
                      <CreditCard className="size-4 mr-2" />
                      Pay {currencySymbol}
                      {formatAmount(selectedPrice)} & Activate Workspace
                    </>
                  )}
                </Button>

                {!isOwnerOrAdmin && (
                  <p className="mt-2 text-center text-xs text-warning dark:text-warning font-medium">
                    Only facility owners & admins have authorization to submit payments.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Enterprise & Manual Invoice Wire Transfer Banner */}
        <section className="rounded-lg border border-border bg-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-12">
          <div className="flex items-center gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
              <Building2 className="size-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-foreground">
                Need an Institutional Invoice or Direct Wire Transfer?
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                We accommodate formal hospital procurement, government parastatals, and HMO networks.
              </p>
            </div>
          </div>

          <a
            href="mailto:billing@vitalcore.health?subject=Hospital%20Wire%20Transfer%20Invoicing"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors px-4 py-2.5 rounded-lg border border-primary hover:bg-accent"
          >
            <span>Request Invoicing</span>
            <ArrowRight className="size-3.5" />
          </a>
        </section>

        {/* Clinical Continuity & FAQ Section */}
        <section className="max-w-3xl mx-auto mb-16">
          <div className="text-center mb-6">
            <h3 className="text-xl font-bold tracking-tight text-foreground">
              Frequently Asked Questions About Subscriptions
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Everything you need to know about your facility account and data privacy.
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-3">
            <AccordionItem
              value="data-safety"
              className="rounded-lg border border-border bg-card px-4"
            >
              <AccordionTrigger className="text-xs sm:text-sm font-semibold hover:no-underline">
                Will our clinic lose any patient records or prescriptions?
              </AccordionTrigger>
              <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                Absolutely not. All patient profiles, consultation encounter notes,
                pharmacy dispensing logs, lab results, and financial invoices remain
                fully encrypted in our high-availability database. Nothing is modified
                or erased during trial conclusion.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="reactivation-time"
              className="rounded-lg border border-border bg-card px-4"
            >
              <AccordionTrigger className="text-xs sm:text-sm font-semibold hover:no-underline">
                How quickly will our medical staff be able to log in after payment?
              </AccordionTrigger>
              <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                Immediately. As soon as your selected payment provider confirms the
                transaction webhook, our system marks your facility subscription as
                active. Any logged-in staff can refresh their browser to immediately
                access the clinical dashboard.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="patient-portal"
              className="rounded-lg border border-border bg-card px-4"
            >
              <AccordionTrigger className="text-xs sm:text-sm font-semibold hover:no-underline">
                Can patients still view their health records on the Patient Portal?
              </AccordionTrigger>
              <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                Yes. The patient portal operates independently for personal patient
                records and appointments. Patient accounts are never redirected to this
                subscription payment interface.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="upgrade-downgrade"
              className="rounded-lg border border-border bg-card px-4"
            >
              <AccordionTrigger className="text-xs sm:text-sm font-semibold hover:no-underline">
                Can we switch tiers or upgrade staff seats later?
              </AccordionTrigger>
              <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                Yes. You can upgrade, downgrade, or add additional facility locations
                anytime from your Facility Settings under the Billing & Subscription tab.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-6 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} VitalCore Health Systems. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs font-medium">
            <Link href="/about" className="hover:text-foreground transition-colors">
              About
            </Link>
            <Link href="/plans" className="hover:text-foreground transition-colors">
              All Plans
            </Link>
            <a
              href="mailto:support@vitalcore.health"
              className="hover:text-foreground transition-colors"
            >
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
