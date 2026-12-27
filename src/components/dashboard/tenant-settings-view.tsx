"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  Save,
  Building,
  CreditCard,
  DollarSign,
  Hospital,
  Check,
  ArrowRight,
  RefreshCw,
  Mail,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { getSafeHttpUrl } from "@/lib/safe-url";
import { uploadImage } from "@/lib/api/upload";
import { TenantLogo } from "@/components/shared/tenant-logo";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTenantSettingsQuery } from "@/hooks/query/operations";
import { useUpdateTenantSettingsMutation } from "@/hooks/mutation/operations";
import { useAuthStore } from "@/stores/auth-store";
import { useGetCurrentSubscription } from "@/hooks/query/subscription";
import { usePlansQuery } from "@/hooks/query/plan";
import { useInitializeSubscriptionMutation } from "@/hooks/mutation/payment";
import {
  getStatusBadgeStyle,
  getTierBadgeStyle,
} from "@/components/shared/subscription-status";
import type { SubscriptionPlan, PlanPrice } from "@/lib/api/plans";
import {
  PAYMENT_PROVIDER_CONFIG,
  type PaymentProvider,
} from "@/lib/api/payment";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const CURRENCY_OPTIONS: { value: string; label: string }[] = [
  { value: "NGN", label: "Nigerian Naira (NGN)" },
  { value: "USD", label: "US Dollar (USD)" },
  { value: "EUR", label: "Euro (EUR)" },
  { value: "GBP", label: "British Pound (GBP)" },
  { value: "CAD", label: "Canadian Dollar (CAD)" },
  { value: "AUD", label: "Australian Dollar (AUD)" },
  { value: "ZAR", label: "South African Rand (ZAR)" },
  { value: "GHS", label: "Ghanaian Cedi (GHS)" },
  { value: "KES", label: "Kenyan Shilling (KES)" },
];

const TIMEZONE_OPTIONS: { value: string; label: string }[] = [
  { value: "Africa/Lagos", label: "Africa/Lagos (GMT+1)" },
  { value: "UTC", label: "UTC (GMT+0)" },
  { value: "America/New_York", label: "America/New York (EST)" },
  { value: "Europe/London", label: "Europe/London" },
];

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

const PROVIDER_LABELS: Record<PaymentProvider, string> = {
  PAYSTACK: "Paystack",
  FLUTTERWAVE: "Flutterwave",
  STRIPE: "Stripe",
};

const LIMIT_DISPLAY_LABELS: Record<string, string> = {
  MAX_STAFF: "Staff seats",
  MAX_PATIENTS: "Patients",
  MAX_LOCATIONS: "Locations",
  MAX_APPOINTMENTS_PER_MONTH: "Appointments / month",
  MAX_DEPARTMENTS: "Departments",
  MAX_INVENTORY_ITEMS: "Inventory items",
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function TenantSettingsView() {
  const router = useRouter();
  const { data: settings, isLoading } = useTenantSettingsQuery();
  const updateMutation = useUpdateTenantSettingsMutation();

  const tenant = useAuthStore((s) => s.tenant);
  const user = useAuthStore((s) => s.user);
  const isOwnerOrAdmin = useAuthStore((s) => s.isOwnerOrAdmin());

  const { data: currentSub, isLoading: isLoadingSub } =
    useGetCurrentSubscription();
  const { data: plansData, isLoading: isLoadingPlans } = usePlansQuery();
  const initializePaymentMutation = useInitializeSubscriptionMutation();

  /* ---- Subscription state ---- */
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [interval, setPayInterval] = useState<"MONTH" | "YEAR">("MONTH");
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [selectedProvider, setSelectedProvider] =
    useState<PaymentProvider>("PAYSTACK");
  const [billingEmail, setBillingEmail] = useState("");

  /* ---- Settings form state ---- */
  const [form, setForm] = useState({
    facilityName: "",
    tagline: "",
    email: "",
    phone: "",
    address: "",
    currency: "",
    taxRatePercent: 0,
    timezone: "",
    emergencyHotline: "",
  });
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        facilityName: settings.facilityName ?? "",
        tagline: settings.tagline ?? "",
        email: settings.email ?? "",
        phone: settings.phone ?? "",
        address: settings.address ?? "",
        currency: settings.currency || settings.defaultCurrency || "",
        taxRatePercent: settings.taxRatePercent ?? 0,
        timezone: settings.timezone || settings.defaultTimezone || "",
        emergencyHotline: settings.emergencyHotline ?? "",
      });
      setLogoUrl(settings.logoUrl ?? null);
    }
  }, [settings]);

  /* Pre-fill billing email */
  useEffect(() => {
    if (!billingEmail && user?.email) {
      setBillingEmail(user.email);
    }
  }, [user, billingEmail]);

  /* Auto-select the current plan tier when plans load */
  useEffect(() => {
    if (!selectedPlanId && plansData && plansData.length > 0) {
      const currentTier = currentSub?.plan?.tier;
      const matched = plansData.find((p) => p.tier === currentTier);
      if (matched) {
        setSelectedPlanId(matched.id);
      } else {
        const standard = plansData.find((p) => p.tier === "STANDARD");
        setSelectedPlanId(standard ? standard.id : plansData[0].id);
      }
    }
  }, [plansData, currentSub, selectedPlanId]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate({
      ...form,
      logoUrl,
      taxRatePercent: Number(form.taxRatePercent) || 0,
    });
  }

  /* ---- Subscription helpers ---- */
  const targetCurrency = tenant?.defaultCurrency || "NGN";
  const currencySymbol =
    CURRENCY_SYMBOLS[targetCurrency] || `${targetCurrency} `;
  const activePlans = (plansData || []).filter((p) => p.isActive);
  const selectedPlan =
    activePlans.find((p) => p.id === selectedPlanId) || activePlans[0];

  function getPlanPrice(plan?: SubscriptionPlan): PlanPrice | undefined {
    if (!plan || !plan.prices) return undefined;
    return (
      plan.prices.find(
        (p) =>
          p.currency === targetCurrency &&
          p.interval === interval &&
          p.isActive,
      ) ||
      plan.prices.find((p) => p.interval === interval && p.isActive) ||
      plan.prices[0]
    );
  }

  const selectedPrice = getPlanPrice(selectedPlan);

  function formatAmount(price?: PlanPrice): string {
    if (!price) return "—";
    const major = price.amount / 100;
    return major.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  const handleCheckout = useCallback(async () => {
    if (!isOwnerOrAdmin) {
      toast.error(
        "Only the facility owner or an administrator can authorize subscription payments.",
      );
      return;
    }

    if (!selectedPlan || !selectedPrice) {
      toast.error("Please select a plan with valid pricing.");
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
            toast.success("Redirecting to payment checkout…");
            window.location.href = safeUrl;
          } else if (data.authorizationUrl) {
            toast.error("Invalid payment checkout URL received.");
          } else {
            toast.info(
              data.message || "Subscription updated.",
            );
            router.push("/dashboard");
          }
        },
        onError: (err: any) => {
          const msg =
            err.response?.data?.message ||
            err.message ||
            "Unable to initialize payment. Try another provider or contact support.";
          toast.error(msg);
        },
      },
    );
  }, [
    isOwnerOrAdmin,
    selectedPlan,
    selectedPrice,
    billingEmail,
    selectedProvider,
    initializePaymentMutation,
    router,
  ]);

  /* ---- Derived subscription display values ---- */
  const sub = currentSub;
  const tierStyle = sub?.plan?.tier
    ? getTierBadgeStyle(sub.plan.tier as any)
    : null;
  const statusStyle = sub?.status
    ? getStatusBadgeStyle(sub.status as any)
    : null;

  const periodEnd =
    sub?.currentPeriodEnd ?? (sub as any)?.currentPeriodEndsAt ?? null;
  const daysUntilRenewal = periodEnd
    ? Math.ceil(
        (new Date(periodEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
      )
    : null;
  const isExpiringSoon =
    daysUntilRenewal !== null && daysUntilRenewal <= 14 && daysUntilRenewal > 0;
  const isExpired =
    daysUntilRenewal !== null && daysUntilRenewal <= 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2">
            <Settings className="h-6 w-6 text-primary" />
            Facility settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure branding, contact details, billing currency, and
            subscription.
          </p>
        </div>
      </div>

      {/* ================================================================ */}
      {/*  Subscription & billing                                          */}
      {/* ================================================================ */}
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Subscription & billing
            </CardTitle>
            {tierStyle && statusStyle && (
              <div className="flex items-center gap-1.5">
                <Badge
                  variant="outline"
                  className={`text-xs font-semibold ${tierStyle.className}`}
                >
                  {tierStyle.label}
                </Badge>
                <Badge
                  variant="outline"
                  className={`text-xs font-semibold ${statusStyle.className}`}
                >
                  {statusStyle.label}
                </Badge>
              </div>
            )}
          </div>
          <CardDescription>
            Current plan details, usage limits, and renewal information.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {isLoadingSub ? (
            <div className="space-y-3">
              <div className="h-4 w-48 animate-pulse rounded bg-muted" />
              <div className="h-4 w-64 animate-pulse rounded bg-muted" />
              <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            </div>
          ) : !sub ? (
            <div className="rounded-lg border border-border bg-muted p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No active subscription found.
              </p>
              <Button
                variant="default"
                size="sm"
                className="mt-3 gap-1.5"
                onClick={() => setShowUpgrade(true)}
              >
                <CreditCard className="size-3.5" />
                Subscribe now
              </Button>
            </div>
          ) : (
            <>
              {/* Expiring soon banner */}
              {(isExpiringSoon || isExpired) && (
                <div
                  className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${
                    isExpired
                      ? "border-destructive bg-destructive-subtle text-destructive"
                      : "border-warning bg-warning-subtle text-warning"
                  }`}
                >
                  <AlertTriangle className="size-4 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">
                      {isExpired
                        ? "Subscription expired"
                        : `Subscription renews in ${daysUntilRenewal} day${daysUntilRenewal === 1 ? "" : "s"}`}
                    </p>
                    <p className="text-xs mt-0.5 opacity-80">
                      {isExpired
                        ? "Renew to restore access for your team."
                        : "Renew or change your plan before the current period ends."}
                    </p>
                  </div>
                </div>
              )}

              {/* Plan details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Plan</p>
                  <p className="text-sm font-semibold text-foreground">
                    {sub.plan?.name || "—"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Billing interval
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {sub.planPrice?.interval === "YEAR"
                      ? "Annual"
                      : "Monthly"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Current period ends
                  </p>
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <Clock className="size-3.5 text-muted-foreground" />
                    {periodEnd
                      ? new Date(periodEnd).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "—"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Amount
                  </p>
                  <p className="text-sm font-semibold text-foreground tabular-nums">
                    {sub.planPrice
                      ? `${currencySymbol}${(sub.planPrice.amount / 100).toLocaleString()} / ${sub.planPrice.interval === "YEAR" ? "yr" : "mo"}`
                      : "—"}
                  </p>
                </div>
              </div>

              {/* Limits usage */}
              {sub.plan?.limits && sub.plan.limits.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground">
                    Plan limits
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {sub.plan.limits.map((lim) => (
                      <div
                        key={lim.key}
                        className="flex items-center justify-between rounded-lg border border-border bg-muted px-3 py-2"
                      >
                        <span className="text-xs text-muted-foreground">
                          {LIMIT_DISPLAY_LABELS[lim.key] ||
                            lim.key
                              .replace(/_/g, " ")
                              .toLowerCase()
                              .replace(/^\w/, (c) => c.toUpperCase())}
                        </span>
                        <span className="text-xs font-semibold text-foreground tabular-nums">
                          {lim.value === null
                            ? "Unlimited"
                            : lim.value.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Enabled features */}
              {sub.plan?.features &&
                sub.plan.features.filter((f) => f.enabled).length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground">
                      Enabled features
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {sub.plan.features
                        .filter((f) => f.enabled)
                        .map((f) => (
                          <Badge
                            key={f.key}
                            variant="outline"
                            className="text-xs font-medium bg-accent text-primary border-primary/20"
                          >
                            <Check className="size-3 mr-1" />
                            {f.key
                              .replace(/_/g, " ")
                              .toLowerCase()
                              .replace(/^\w/, (c) => c.toUpperCase())}
                          </Badge>
                        ))}
                    </div>
                  </div>
                )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-2 border-t border-border">
                {isOwnerOrAdmin && (
                  <Button
                    variant={isExpired || isExpiringSoon ? "default" : "outline"}
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setShowUpgrade(!showUpgrade)}
                  >
                    {showUpgrade ? (
                      "Hide plans"
                    ) : (
                      <>
                        <ArrowRight className="size-3.5" />
                        {isExpired
                          ? "Renew subscription"
                          : isExpiringSoon
                            ? "Renew now"
                            : "Change plan"}
                      </>
                    )}
                  </Button>
                )}
                <a
                  href="mailto:billing@vitalcore.health?subject=Subscription%20Inquiry"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Mail className="size-3.5" />
                  Contact billing
                </a>
              </div>
            </>
          )}

          {/* ========================================================== */}
          {/*  Upgrade / renewal section (toggled)                        */}
          {/* ========================================================== */}
          {showUpgrade && isOwnerOrAdmin && (
            <div className="space-y-6 pt-4 border-t border-border animate-in fade-in slide-in-from-top-2 duration-200">
              {/* Interval toggle */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    Select a plan
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Choose billing interval and plan tier.
                  </p>
                </div>
                <div className="flex items-center rounded-lg bg-muted p-1 border border-border">
                  <button
                    type="button"
                    onClick={() => setPayInterval("MONTH")}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                      interval === "MONTH"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayInterval("YEAR")}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-all flex items-center gap-1.5 ${
                      interval === "YEAR"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Annual
                    <span className="rounded-full bg-success-subtle text-success px-1.5 py-0.5 text-xs font-medium">
                      Save 20%
                    </span>
                  </button>
                </div>
              </div>

              {/* Plan cards */}
              {isLoadingPlans ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-56 rounded-lg border border-border bg-muted animate-pulse"
                    />
                  ))}
                </div>
              ) : activePlans.length === 0 ? (
                <div className="rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">
                  No plans available for {targetCurrency}. Contact
                  billing@vitalcore.health.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {activePlans.map((plan) => {
                    const price = getPlanPrice(plan);
                    const isSelected = selectedPlanId === plan.id;
                    const isCurrent = sub?.plan?.tier === plan.tier;

                    return (
                      <div
                        key={plan.id}
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`relative flex flex-col rounded-lg border cursor-pointer transition-colors p-4 ${
                          isSelected
                            ? "border-primary bg-accent"
                            : "border-border bg-card hover:border-primary/50"
                        }`}
                      >
                        {isCurrent && (
                          <Badge
                            variant="outline"
                            className="absolute top-2 right-2 text-xs font-medium bg-accent text-primary border-primary/20"
                          >
                            Current
                          </Badge>
                        )}

                        <p className="text-xs font-medium text-primary uppercase tracking-wide">
                          {plan.tier}
                        </p>
                        <h4 className="text-sm font-semibold text-foreground mt-1">
                          {plan.name}
                        </h4>

                        <div className="mt-3 flex items-baseline gap-0.5">
                          {price ? (
                            <>
                              <span className="text-xs font-semibold text-foreground">
                                {currencySymbol}
                              </span>
                              <span className="text-xl font-semibold tracking-tight text-foreground tabular-nums">
                                {formatAmount(price)}
                              </span>
                              <span className="text-xs text-muted-foreground ml-0.5">
                                / {interval === "MONTH" ? "mo" : "yr"}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              Custom pricing
                            </span>
                          )}
                        </div>

                        {/* Key limits preview */}
                        <ul className="mt-3 space-y-1 text-xs text-muted-foreground flex-1">
                          {plan.limits?.slice(0, 3).map((lim) => (
                            <li
                              key={lim.key}
                              className="flex items-center justify-between"
                            >
                              <span>
                                {LIMIT_DISPLAY_LABELS[lim.key] || lim.key}
                              </span>
                              <span className="font-semibold text-foreground tabular-nums">
                                {lim.value === null
                                  ? "∞"
                                  : lim.value.toLocaleString()}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <Button
                          type="button"
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          className="mt-4 w-full text-xs"
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle2 className="size-3.5 mr-1" />
                              Selected
                            </>
                          ) : (
                            "Select"
                          )}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Checkout row */}
              {selectedPlan && selectedPrice && (
                <div className="rounded-lg border border-border bg-muted p-5">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
                    {/* Payment provider */}
                    <div className="md:col-span-3 space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">
                        Payment provider
                      </Label>
                      <Select
                        value={selectedProvider}
                        onValueChange={(v) =>
                          setSelectedProvider(v as PaymentProvider)
                        }
                      >
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(
                            [
                              "PAYSTACK",
                              "FLUTTERWAVE",
                              "STRIPE",
                            ] as PaymentProvider[]
                          ).map((p) => {
                            const cfg = PAYMENT_PROVIDER_CONFIG[p];
                            return (
                              <SelectItem
                                key={p}
                                value={p}
                                disabled={!cfg.enabled}
                              >
                                {PROVIDER_LABELS[p]}
                                {!cfg.enabled ? " (Coming soon)" : ""}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Billing email */}
                    <div className="md:col-span-4 space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">
                        Billing email
                      </Label>
                      <Input
                        type="email"
                        value={billingEmail}
                        onChange={(e) => setBillingEmail(e.target.value)}
                        placeholder="finance@facility.com"
                        className="h-9 text-xs"
                      />
                    </div>

                    {/* Summary + CTA */}
                    <div className="md:col-span-5 flex items-end gap-3">
                      <div className="flex-1 text-right">
                        <p className="text-xs text-muted-foreground">
                          Total due now
                        </p>
                        <p className="text-lg font-semibold text-foreground tabular-nums">
                          {currencySymbol}
                          {formatAmount(selectedPrice)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        disabled={
                          initializePaymentMutation.isPending ||
                          !billingEmail.includes("@")
                        }
                        onClick={handleCheckout}
                        className="gap-1.5 px-5"
                      >
                        {initializePaymentMutation.isPending ? (
                          <>
                            <RefreshCw className="size-3.5 animate-spin" />
                            Processing…
                          </>
                        ) : (
                          <>
                            <CreditCard className="size-3.5" />
                            Pay & activate
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {!isOwnerOrAdmin && (
                    <p className="mt-3 text-xs text-warning font-medium">
                      Only facility owners and admins can authorize payments.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ================================================================ */}
      {/*  Hospital settings form                                          */}
      {/* ================================================================ */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Hospital Identity */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Hospital className="h-5 w-5 text-primary" />
              Hospital identity
            </CardTitle>
            <CardDescription>
              Legal name, tagline, and emergency hotline shown on invoices and
              discharge summaries.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tenantLogo">Facility logo</Label>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 min-w-40 items-center justify-center rounded-md border bg-background px-3">
                  <TenantLogo src={logoUrl} alt="Facility logo preview" width={160} height={48} className="max-h-12 max-w-40" />
                </div>
                <div className="space-y-1.5">
                  <Input
                    id="tenantLogo"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={!isOwnerOrAdmin || isUploadingLogo}
                    onChange={async (event) => {
                      const file = event.currentTarget.files?.[0];
                      event.currentTarget.value = "";
                      if (!file) return;
                      if (file.size > 5 * 1024 * 1024) {
                        toast.error("Choose an image smaller than 5 MB.");
                        return;
                      }
                      setIsUploadingLogo(true);
                      try {
                        const uploaded = await uploadImage(file);
                        await new Promise<void>((resolve, reject) => {
                          updateMutation.mutate({ logoUrl: uploaded.url }, {
                            onSuccess: () => resolve(),
                            onError: reject,
                          });
                        });
                        setLogoUrl(uploaded.url);
                        toast.success("Facility logo updated.");
                      } catch {
                        toast.error("Unable to upload facility logo.");
                      } finally {
                        setIsUploadingLogo(false);
                      }
                    }}
                    className="max-w-xs"
                  />
                  <p className="text-xs text-muted-foreground">PNG, JPEG, or WebP. Maximum 5 MB.</p>
                </div>
                {logoUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!isOwnerOrAdmin || isUploadingLogo}
                    onClick={() => {
                      setLogoUrl(null);
                      updateMutation.mutate({ logoUrl: null });
                    }}
                  >
                    Use VitalCore logo
                  </Button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="facilityName">Hospital name</Label>
                <Input
                  id="facilityName"
                  value={form.facilityName}
                  onChange={(e) =>
                    setForm({ ...form, facilityName: e.target.value })
                  }
                  placeholder="e.g. VitalCore Specialist Hospital"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emergencyHotline">Emergency hotline</Label>
                <Input
                  id="emergencyHotline"
                  value={form.emergencyHotline}
                  onChange={(e) =>
                    setForm({ ...form, emergencyHotline: e.target.value })
                  }
                  placeholder="e.g. +234 800 911 0000"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tagline">Tagline</Label>
              <Input
                id="tagline"
                value={form.tagline}
                onChange={(e) =>
                  setForm({ ...form, tagline: e.target.value })
                }
                placeholder="e.g. Excellence in clinical healthcare & patient recovery"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact & Location */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Building className="h-5 w-5 text-primary" />
              Contact & address
            </CardTitle>
            <CardDescription>
              Contact details used in SMS alerts, referral summaries, and HMO
              correspondence.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="info@vitalcore.health"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  placeholder="+234 1 800 84825"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                rows={2}
                value={form.address}
                onChange={(e) =>
                  setForm({ ...form, address: e.target.value })
                }
                placeholder="e.g. Plot 12, Healthcare Boulevard, Victoria Island, Lagos"
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Financial & Localization */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Currency & regional preferences
            </CardTitle>
            <CardDescription>
              Billing currency, VAT rate, and timezone.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="currency">Base currency</Label>
                <Select
                  value={form.currency || undefined}
                  onValueChange={(val) =>
                    setForm({ ...form, currency: val })
                  }
                >
                  <SelectTrigger id="currency">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="taxRate">VAT / tax rate (%)</Label>
                <Input
                  id="taxRate"
                  type="number"
                  step="0.1"
                  value={form.taxRatePercent}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      taxRatePercent: Number(e.target.value),
                    })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="timezone">Timezone</Label>
                <Select
                  value={form.timezone || undefined}
                  onValueChange={(val) =>
                    setForm({ ...form, timezone: val })
                  }
                >
                  <SelectTrigger id="timezone">
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    {(TIMEZONE_OPTIONS.some((option) => option.value === form.timezone)
                      ? TIMEZONE_OPTIONS
                      : form.timezone
                        ? [
                            { value: form.timezone, label: form.timezone },
                            ...TIMEZONE_OPTIONS,
                          ]
                        : TIMEZONE_OPTIONS
                    ).map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={updateMutation.isPending}
            className="gap-2 px-6"
          >
            <Save className="h-4 w-4" />
            {updateMutation.isPending ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
