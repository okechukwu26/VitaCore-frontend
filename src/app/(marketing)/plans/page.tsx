"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";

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
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { SubscriptionPlan } from "@/lib/api/plans";
import { usePlansQuery } from "@/hooks/query/plan";
import { useLocationQuery } from "@/hooks/query/loc";
import { hasActivePriceForCurrency, UserLocation } from "@/lib/geo";

const FEATURE_NAMES: Record<string, string> = {
  APPOINTMENTS: "Appointment Scheduling",
  QUEUE_MANAGEMENT: "Patient Queue & Triage",
  EMR: "Full EMR & Encounter Notes",
  BILLING: "Invoicing & Revenue Billing",
  MULTI_LOCATION: "Multi-Location Support",
  ADVANCED_REPORTS: "Analytics & Custom Reporting",
  API_ACCESS: "Developer REST API Access",
  PRIORITY_SUPPORT: "24/7 Dedicated Support & SLA",
  CUSTOM_BRANDING: "Custom Domain & Branding",
  INVENTORY_MANAGEMENT: "Pharmacy & Inventory Control",
  LABORATORY: "Laboratory Diagnostic Catalog",
  RADIOLOGY: "Radiology & Imaging Workflows",
};

const FALLBACK_LOCATION: UserLocation = {
  countryCode: "UNKNOWN",
  countryName: "Unknown Region",
  currency: null,
  currencySymbol: "",
  isSupported: false,
};

const comparisonRows = [
  { label: "Staff Accounts", key: "MAX_STAFF", kind: "limit" },
  { label: "Physical Locations", key: "MAX_LOCATIONS", kind: "limit" },
  {
    label: "Monthly Appointments",
    key: "MAX_APPOINTMENTS_PER_MONTH",
    kind: "limit",
  },
  { label: "Encounters & EMR", key: "EMR", kind: "feature" },
  {
    label: "Pharmacy & Inventory",
    key: "INVENTORY_MANAGEMENT",
    kind: "feature",
  },
  { label: "Billing & Invoices", key: "BILLING", kind: "feature" },
  { label: "Lab & Radiology", key: "LABORATORY", kind: "feature" },
  { label: "Advanced Analytics", key: "ADVANCED_REPORTS", kind: "feature" },
  { label: "Developer REST API", key: "API_ACCESS", kind: "feature" },
  { label: "Priority Support", key: "PRIORITY_SUPPORT", kind: "feature" },
] as const;

export default function PlansPage() {
  const { data, isError, isLoading: isLoadingPlans } = usePlansQuery();
  const plans = data ?? [];
  const [interval, setInterval] = useState<"MONTH" | "YEAR">("MONTH");

  const { data: detected, isLoading: isLoadingLocation } = useLocationQuery();
  const location = detected ?? FALLBACK_LOCATION;

  // Wait for both requests so the page never flashes the wrong state.
  const isLoading = isLoadingPlans || isLoadingLocation;

  const isLocationSupported =
    !isLoadingLocation &&
    location.isSupported &&
    Boolean(location.currency) &&
    hasActivePriceForCurrency(plans, location.currency);

  function formatPrice(plan: SubscriptionPlan) {
    if (!isLocationSupported) {
      return {
        price: "Unavailable",
        sub: `No pricing for ${location.countryName}`,
      };
    }

    if (plan.tier === "ENTERPRISE" || plan.prices.length === 0) {
      return { price: "Custom", sub: "Billed annually or negotiated" };
    }

    const priceObj =
      plan.prices.find(
        (p) => p.currency === location.currency && p.interval === interval,
      ) ||
      plan.prices.find(
        (p) => p.currency === "USD" && p.interval === interval,
      ) ||
      plan.prices[0];

    if (!priceObj) {
      return { price: "Unavailable", sub: `No price for ${location.currency}` };
    }

    const symbol = location.currencySymbol || "$";
    const amount =
      location.currency === "NGN" || location.currency === "KES"
        ? (priceObj.amount / 100).toLocaleString()
        : (priceObj.amount / 100).toFixed(0);

    return {
      price: `${symbol}${amount}`,
      sub: interval === "MONTH" ? "per month" : "per year (2 months free)",
    };
  }

  function getLimitValue(plan: SubscriptionPlan, key: string): string {
    const lim = plan.limits?.find((l) => l.key === key);
    if (!lim || lim.value === null || lim.value === undefined)
      return "Unlimited";
    return lim.value.toLocaleString();
  }

  function getComparisonValue(
    plan: SubscriptionPlan,
    row: (typeof comparisonRows)[number],
  ) {
    if (row.kind === "limit") return getLimitValue(plan, row.key);
    return plan.features.find((feature) => feature.key === row.key)?.enabled
      ? "Included"
      : "—";
  }

  return (
    <article className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* Header */}
      <header className="mx-auto max-w-3xl text-center">
        <ScrollReveal animation="fade-down">
          <Badge variant="secondary" className="mb-4">
            Transparent Pricing
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-balance">
            Subscription plans tailored to your facility size
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg leading-relaxed">
            All plans include core EMR, tenant isolation, and unlimited
            encrypted storage. Pricing is deduced automatically from your
            browser location.
          </p>
        </ScrollReveal>

        {/* Location Detection Banner / Controls */}
        <ScrollReveal
          animation="fade-up"
          delay={100}
          className="mt-8 flex flex-col items-center gap-4"
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* Detected Location Badge */}
            <div
              className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-muted/60 px-4 py-2 text-xs font-semibold backdrop-blur-md"
              aria-live="polite"
            >
              {isLoadingLocation ? (
                <>
                  <Loader2 className="size-3.5 animate-spin text-primary" />
                  <span>Detecting your region…</span>
                </>
              ) : (
                <>
                  <MapPin className="size-3.5 text-primary" />
                  <span>Detected Region:</span>
                  <span className="font-bold text-foreground">
                    {location.countryName}{" "}
                    {location.currency
                      ? `(${location.currencySymbol} ${location.currency})`
                      : ""}
                  </span>
                </>
              )}
            </div>

            {/* Billing Interval Toggle */}
            {isLocationSupported && (
              <div className="inline-flex items-center rounded-xl border border-border/80 bg-muted/60 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setInterval("MONTH")}
                  className={`rounded-lg px-3.5 py-1 text-xs font-semibold transition-all ${
                    interval === "MONTH"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setInterval("YEAR")}
                  className={`flex items-center gap-1 rounded-lg px-3.5 py-1 text-xs font-semibold transition-all ${
                    interval === "YEAR"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>Annual</span>
                  <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.2 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                    -20%
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Regional Availability Alert (only after detection finishes) */}
          {!isLoading && !isLocationSupported && (
            <div className="mt-4 w-full max-w-2xl rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-left backdrop-blur-md">
              <div className="flex items-start gap-3">
                <AlertTriangle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                    No pricing available for {location.countryName}
                  </p>
                  <p className="text-xs text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
                    VitalCore does not currently support automated subscriptions
                    or local billing in your country. Self-service registration
                    is restricted for your region.
                  </p>
                  <div className="pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-amber-500/40 bg-amber-500/20 text-amber-950 dark:text-amber-100 hover:bg-amber-500/30 text-xs font-semibold"
                      asChild
                    >
                      <Link href="mailto:sales@vitalcore.health?subject=Inquiry%20from%20Unsupported%20Country">
                        <Mail className="size-3.5 mr-1.5" />
                        <span>Contact International Enterprise Sales</span>
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </ScrollReveal>
      </header>

      {isLoading ? (
        <div
          className="mt-14 flex items-center justify-center gap-2 text-sm text-muted-foreground"
          role="status"
        >
          <Loader2 className="size-4 animate-spin" />
          <span>Loading pricing for your region…</span>
        </div>
      ) : isError || plans.length === 0 ? (
        <p className="mt-14 text-center text-sm text-muted-foreground">
          Subscription plans are currently unavailable. Please contact sales for
          current pricing.
        </p>
      ) : (
        <>
          {/* Pricing Cards Grid */}
          <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4 items-stretch">
            {plans.map((plan, idx) => {
              const isFeatured = plan.tier === "PROFESSIONAL";
              const pricing = formatPrice(plan);

              return (
                <ScrollReveal
                  key={plan.id || plan.tier}
                  animation="fade-up"
                  delay={idx * 100}
                  className="flex"
                >
                  <Card
                    className={`glass-card relative flex flex-col w-full rounded-2xl border transition-all ${
                      isFeatured
                        ? "border-primary shadow-xl ring-2 ring-primary/30 bg-card/90 glow-cyan"
                        : "border-border/60 bg-card/60"
                    } ${!isLocationSupported ? "opacity-75" : ""}`}
                  >
                    {isFeatured ? (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                        <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-sky-600 to-teal-600 px-3.5 py-0.5 text-xs font-bold text-white shadow-md">
                          <Sparkles className="size-3" />
                          Most Popular
                        </span>
                      </div>
                    ) : null}

                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xl font-bold">
                          {plan.name}
                        </CardTitle>
                        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                          {plan.tier}
                        </span>
                      </div>
                      <CardDescription className="text-xs leading-relaxed min-h-[40px]">
                        {plan.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex-1 space-y-6">
                      {/* Price Block */}
                      <div className="rounded-xl border border-border/50 bg-background/50 p-4">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-extrabold tracking-tight text-foreground">
                            {pricing.price}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground font-medium">
                          {pricing.sub}
                        </p>
                      </div>

                      {/* Limit Badges */}
                      <div className="space-y-1.5 text-xs border-b border-border/50 pb-4">
                        <div className="flex justify-between py-1 text-muted-foreground">
                          <span>Max Staff</span>
                          <span className="font-semibold text-foreground">
                            {getLimitValue(plan, "MAX_STAFF")}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 text-muted-foreground">
                          <span>Max Locations</span>
                          <span className="font-semibold text-foreground">
                            {getLimitValue(plan, "MAX_LOCATIONS")}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 text-muted-foreground">
                          <span>Monthly Appointments</span>
                          <span className="font-semibold text-foreground">
                            {getLimitValue(plan, "MAX_APPOINTMENTS_PER_MONTH")}
                          </span>
                        </div>
                      </div>

                      {/* Feature Highlights Checklist */}
                      <div className="space-y-2.5">
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Key Features
                        </p>
                        <ul className="space-y-2 text-xs">
                          {plan.features.map((feat) => {
                            const label = FEATURE_NAMES[feat.key] || feat.key;
                            return (
                              <li
                                key={feat.key}
                                className={`flex items-start gap-2 ${
                                  feat.enabled
                                    ? "text-foreground"
                                    : "text-muted-foreground/60 line-through"
                                }`}
                              >
                                {feat.enabled ? (
                                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                                ) : (
                                  <X className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/40" />
                                )}
                                <span>{label}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-2">
                      {isLocationSupported ? (
                        <Button
                          className={`w-full rounded-xl font-semibold ${
                            isFeatured
                              ? "bg-gradient-to-r from-sky-600 to-teal-600 text-white shadow-md hover:shadow-lg"
                              : "border-border/80"
                          }`}
                          variant={isFeatured ? "default" : "outline"}
                          asChild
                        >
                          <Link href="/signup">
                            {plan.tier === "ENTERPRISE"
                              ? "Contact Enterprise"
                              : "Get started"}
                          </Link>
                        </Button>
                      ) : (
                        <Button
                          className="w-full rounded-xl font-semibold border-border/80"
                          variant="outline"
                          asChild
                        >
                          <Link href="mailto:sales@vitalcore.health?subject=Regional%20Pricing%20Inquiry">
                            <Lock className="size-3.5 mr-1.5 text-muted-foreground" />
                            <span>Unavailable in Region</span>
                          </Link>
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Feature Comparison Matrix Section */}
          <section className="mt-24">
            <ScrollReveal animation="fade-up">
              <div className="mx-auto max-w-3xl text-center mb-12">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Complete Feature Comparison
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Review exact entitlement limits, storage capacity, and
                  clinical tools side by side.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={100}>
              <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border/60 bg-muted/40 text-xs font-semibold text-foreground uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Capability</th>
                      {plans.map((plan) => (
                        <th key={plan.id} className="px-6 py-4">
                          {plan.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {comparisonRows.map((row) => (
                      <tr
                        key={row.key}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-6 py-3.5 font-medium text-foreground">
                          {row.label}
                        </td>
                        {plans.map((plan) => (
                          <td
                            key={plan.id}
                            className="px-6 py-3.5 text-muted-foreground"
                          >
                            {getComparisonValue(plan, row)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ScrollReveal>
          </section>
        </>
      )}

      {/* FAQ Section */}
      <section className="mt-24 rounded-3xl border border-border/60 bg-card/60 p-8 sm:p-12 backdrop-blur-md">
        <ScrollReveal animation="fade-up">
          <div className="mx-auto max-w-2xl text-center mb-8">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Everything you need to know about VitalCore subscriptions and
              migration.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto text-sm">
          {[
            {
              q: "How does regional pricing work?",
              a: "VitalCore automatically checks your browser's location and presents subscription rates in your country's currency. If your country is not yet supported for automated billing, our sales team can provide custom onboarding.",
            },
            {
              q: "Can I upgrade or downgrade my subscription anytime?",
              a: "Yes. Upgrades take effect immediately with prorated billing. Downgrades are queued to take effect seamlessly at the end of the current billing period.",
            },
            {
              q: "How does data isolation work between different clinics?",
              a: "Every hospital or clinic on VitalCore has a dedicated tenant scope. All queries, files, patient accounts, and audit records are partitioned using row-level security.",
            },
            {
              q: "Do you offer data migration from our existing EMR?",
              a: "Yes. Our enterprise onboarding team provides automated CSV/HL7/FHIR ingest tools to migrate patient demographics, previous encounters, and clinical records securely.",
            },
          ].map((item, idx) => (
            <ScrollReveal key={item.q} animation="fade-up" delay={idx * 80}>
              <div className="rounded-xl border border-border/50 bg-background/50 p-5 space-y-2">
                <p className="font-semibold text-foreground">{item.q}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.a}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </article>
  );
}
