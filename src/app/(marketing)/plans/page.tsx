"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Check, Loader2, Mail, MapPin, Minus } from "lucide-react";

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
import { cn } from "@/lib/utils";
import { SubscriptionPlan } from "@/lib/api/plans";
import { usePlansQuery } from "@/hooks/query/plan";
import { useLocationQuery } from "@/hooks/query/loc";
import { hasActivePriceForCurrency, UserLocation } from "@/lib/geo";

const FEATURE_NAMES: Record<string, string> = {
  APPOINTMENTS: "Appointment scheduling",
  QUEUE_MANAGEMENT: "Patient queue and triage",
  EMR: "EMR and encounter notes",
  BILLING: "Invoicing and billing",
  MULTI_LOCATION: "Multiple locations",
  ADVANCED_REPORTS: "Analytics and reporting",
  API_ACCESS: "REST API access",
  PRIORITY_SUPPORT: "Priority support",
  CUSTOM_BRANDING: "Custom domain and branding",
  INVENTORY_MANAGEMENT: "Pharmacy and inventory",
  LABORATORY: "Laboratory catalog",
  RADIOLOGY: "Radiology and imaging",
};

const FALLBACK_LOCATION: UserLocation = {
  countryCode: "UNKNOWN",
  countryName: "Unknown region",
  currency: null,
  currencySymbol: "",
  isSupported: false,
};

const comparisonRows = [
  { label: "Staff accounts", key: "MAX_STAFF", kind: "limit" },
  { label: "Locations", key: "MAX_LOCATIONS", kind: "limit" },
  {
    label: "Monthly appointments",
    key: "MAX_APPOINTMENTS_PER_MONTH",
    kind: "limit",
  },
  { label: "Encounters and EMR", key: "EMR", kind: "feature" },
  {
    label: "Pharmacy and inventory",
    key: "INVENTORY_MANAGEMENT",
    kind: "feature",
  },
  { label: "Billing and invoices", key: "BILLING", kind: "feature" },
  { label: "Laboratory and radiology", key: "LABORATORY", kind: "feature" },
  { label: "Advanced analytics", key: "ADVANCED_REPORTS", kind: "feature" },
  { label: "REST API", key: "API_ACCESS", kind: "feature" },
  { label: "Priority support", key: "PRIORITY_SUPPORT", kind: "feature" },
] as const;

const faqs = [
  {
    q: "How does regional pricing work?",
    a: "We detect your location and show prices in your local currency. If your country is not yet supported for automated billing, our sales team can arrange onboarding.",
  },
  {
    q: "Can I upgrade or downgrade at any time?",
    a: "Yes. Upgrades apply immediately with prorated billing. Downgrades take effect at the end of the current billing period.",
  },
  {
    q: "How is data separated between clinics?",
    a: "Each hospital or clinic has its own tenant. Queries, files, patient accounts, and audit records are scoped to that tenant.",
  },
  {
    q: "Can you migrate data from our existing EMR?",
    a: "Our onboarding team can help import patient demographics and prior records from CSV, HL7, or FHIR exports. Contact sales to scope it.",
  },
];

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
    return plan.features.find((feature) => feature.key === row.key)?.enabled ? (
      <>
        <Check className="size-4 text-success" aria-hidden="true" />
        <span className="sr-only">Included</span>
      </>
    ) : (
      <>
        <Minus className="size-4 text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">Not included</span>
      </>
    );
  }

  return (
    <article className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* Header */}
      <header className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Plans for every facility size
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          Every plan includes core EMR and tenant data separation. Prices are
          shown in your local currency based on your detected location.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div
            className="inline-flex h-10 items-center gap-2 rounded-md border bg-card px-3 text-sm"
            aria-live="polite"
          >
            {isLoadingLocation ? (
              <>
                <Loader2 className="size-4 animate-spin text-primary" />
                <span className="text-muted-foreground">Detecting region…</span>
              </>
            ) : (
              <>
                <MapPin className="size-4 text-muted-foreground" />
                <span className="text-muted-foreground">Region</span>
                <span className="font-medium">
                  {location.countryName}
                  {location.currency
                    ? ` · ${location.currencySymbol} ${location.currency}`
                    : ""}
                </span>
              </>
            )}
          </div>

          {isLocationSupported && (
            <div
              className="inline-flex h-10 items-center rounded-md border bg-card p-1"
              role="group"
              aria-label="Billing interval"
            >
              {(
                [
                  { value: "MONTH", label: "Monthly" },
                  { value: "YEAR", label: "Annual" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setInterval(opt.value)}
                  aria-pressed={interval === opt.value}
                  className={cn(
                    "h-8 rounded-sm px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    interval === opt.value
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {!isLoading && !isLocationSupported && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-lg border bg-warning-subtle p-4"
          >
            <AlertTriangle
              className="mt-0.5 size-5 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-warning">
                No pricing available for {location.countryName}
              </p>
              <p className="text-sm text-foreground/80">
                Automated subscriptions and local billing are not available in
                your country yet, so self-service registration is restricted.
                Contact sales to arrange access.
              </p>
              <div className="pt-2">
                <Button size="sm" variant="outline" className="h-9" asChild>
                  <Link href="mailto:sales@vitalcore.health?subject=Inquiry%20from%20Unsupported%20Country">
                    <Mail className="size-4" />
                    Contact sales
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      {isLoading ? (
        <div
          className="mt-14 flex items-center gap-2 text-sm text-muted-foreground"
          role="status"
        >
          <Loader2 className="size-4 animate-spin" />
          <span>Loading pricing for your region…</span>
        </div>
      ) : isError || plans.length === 0 ? (
        <p className="mt-14 text-sm text-muted-foreground">
          Subscription plans are currently unavailable. Please contact sales
          for current pricing.
        </p>
      ) : (
        <>
          {/* Plan cards */}
          <div className="mt-12 grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-4">
            {plans.map((plan) => {
              const isFeatured = plan.tier === "PROFESSIONAL";
              const pricing = formatPrice(plan);

              return (
                <Card
                  key={plan.id || plan.tier}
                  className={cn(
                    "flex w-full flex-col gap-0 rounded-lg py-0 shadow-none",
                    isFeatured && "border-primary ring-1 ring-primary",
                  )}
                >
                  <CardHeader className="p-5 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base font-semibold">
                        {plan.name}
                      </CardTitle>
                      {isFeatured && <Badge>Most popular</Badge>}
                    </div>
                    <CardDescription className="min-h-10 text-sm">
                      {plan.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-5 px-5 pb-5">
                    <div>
                      <p className="text-3xl font-semibold tracking-tight tabular-nums">
                        {pricing.price}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {pricing.sub}
                      </p>
                    </div>

                    <dl className="space-y-2 border-y py-4 text-sm">
                      {[
                        ["Staff", "MAX_STAFF"],
                        ["Locations", "MAX_LOCATIONS"],
                        ["Appointments / month", "MAX_APPOINTMENTS_PER_MONTH"],
                      ].map(([label, key]) => (
                        <div key={key} className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">{label}</dt>
                          <dd className="font-medium tabular-nums">
                            {getLimitValue(plan, key)}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <ul className="space-y-2 text-sm">
                      {plan.features.map((feat) => {
                        const label = FEATURE_NAMES[feat.key] || feat.key;
                        return (
                          <li
                            key={feat.key}
                            className={cn(
                              "flex items-start gap-2",
                              !feat.enabled && "text-muted-foreground",
                            )}
                          >
                            {feat.enabled ? (
                              <Check
                                className="mt-0.5 size-4 shrink-0 text-success"
                                aria-hidden="true"
                              />
                            ) : (
                              <Minus
                                className="mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {label}
                              {!feat.enabled && (
                                <span className="sr-only"> (not included)</span>
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </CardContent>

                  <CardFooter className="p-5 pt-0">
                    {isLocationSupported ? (
                      <Button
                        className="h-10 w-full"
                        variant={isFeatured ? "default" : "outline"}
                        asChild
                      >
                        <Link href="/signup">
                          {plan.tier === "ENTERPRISE"
                            ? "Contact sales"
                            : "Get started"}
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        className="h-10 w-full"
                        variant="outline"
                        asChild
                      >
                        <Link href="mailto:sales@vitalcore.health?subject=Regional%20Pricing%20Inquiry">
                          Contact sales
                        </Link>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          {/* Comparison */}
          <section className="mt-20" aria-labelledby="compare-heading">
            <h2
              id="compare-heading"
              className="text-2xl font-semibold tracking-tight"
            >
              Compare plans
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Limits and included modules for each plan.
            </p>

            <div className="mt-6 overflow-x-auto rounded-lg border bg-card">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Capability
                    </th>
                    {plans.map((plan) => (
                      <th
                        key={plan.id}
                        className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground"
                      >
                        {plan.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {comparisonRows.map((row) => (
                    <tr key={row.key} className="hover:bg-muted/40">
                      <td className="px-5 py-3 font-medium">{row.label}</td>
                      {plans.map((plan) => (
                        <td
                          key={plan.id}
                          className="px-5 py-3 tabular-nums text-muted-foreground"
                        >
                          {getComparisonValue(plan, row)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* FAQ */}
      <section className="mt-20" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight">
          Frequently asked questions
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {faqs.map((item) => (
            <div key={item.q}>
              <dt className="text-base font-semibold">{item.q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}