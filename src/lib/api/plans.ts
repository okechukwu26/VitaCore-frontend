import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export type PlanPrice = {
  id: string;
  interval: "MONTH" | "YEAR";
  currency:
    | "NGN"
    | "USD"
    | "EUR"
    | "GBP"
    | "CAD"
    | "AUD"
    | "ZAR"
    | "GHS"
    | "KES";
  amount: number; // in minor units (kobo, cents, pence, pesewas)
  isActive: boolean;
};

export type PlanLimit = {
  id?: string;
  key: string;
  value: number | null;
};

export type PlanFeature = {
  id?: string;
  key: string;
  enabled: boolean;
};

export type SubscriptionPlan = {
  id: string;
  tier: "BASIC" | "STANDARD" | "PROFESSIONAL" | "ENTERPRISE";
  name: string;
  description: string;
  isActive: boolean;
  sortOrder: number;
  prices: PlanPrice[];
  limits: PlanLimit[];
  features: PlanFeature[];
};

export const FALLBACK_PLANS: SubscriptionPlan[] = [
  {
    id: "plan-basic",
    tier: "BASIC",
    name: "Basic",
    description:
      "Essential tools for private practices and small clinics digitizing patient records, encounters, and appointment scheduling.",
    isActive: true,
    sortOrder: 1,
    prices: [
      {
        id: "p-basic-m-ngn",
        interval: "MONTH",
        currency: "NGN",
        amount: 1500000,
        isActive: true,
      },
      {
        id: "p-basic-y-ngn",
        interval: "YEAR",
        currency: "NGN",
        amount: 15000000,
        isActive: true,
      },
      {
        id: "p-basic-m-usd",
        interval: "MONTH",
        currency: "USD",
        amount: 1900,
        isActive: true,
      },
      {
        id: "p-basic-y-usd",
        interval: "YEAR",
        currency: "USD",
        amount: 19000,
        isActive: true,
      },
      {
        id: "p-basic-m-gbp",
        interval: "MONTH",
        currency: "GBP",
        amount: 1500,
        isActive: true,
      },
      {
        id: "p-basic-y-gbp",
        interval: "YEAR",
        currency: "GBP",
        amount: 15000,
        isActive: true,
      },
      {
        id: "p-basic-m-eur",
        interval: "MONTH",
        currency: "EUR",
        amount: 1800,
        isActive: true,
      },
      {
        id: "p-basic-y-eur",
        interval: "YEAR",
        currency: "EUR",
        amount: 18000,
        isActive: true,
      },
      {
        id: "p-basic-m-ghs",
        interval: "MONTH",
        currency: "GHS",
        amount: 25000,
        isActive: true,
      },
      {
        id: "p-basic-y-ghs",
        interval: "YEAR",
        currency: "GHS",
        amount: 250000,
        isActive: true,
      },
      {
        id: "p-basic-m-kes",
        interval: "MONTH",
        currency: "KES",
        amount: 250000,
        isActive: true,
      },
      {
        id: "p-basic-y-kes",
        interval: "YEAR",
        currency: "KES",
        amount: 2500000,
        isActive: true,
      },
    ],
    limits: [
      { key: "MAX_STAFF", value: 5 },
      { key: "MAX_LOCATIONS", value: 1 },
      { key: "MAX_DEPARTMENTS", value: 3 },
      { key: "MAX_PATIENTS", value: 500 },
      { key: "MAX_APPOINTMENTS_PER_MONTH", value: 300 },
      { key: "MAX_STORAGE_GB", value: 2 },
      { key: "MAX_API_REQUESTS_PER_MONTH", value: 0 },
      { key: "MAX_EMAILS_PER_MONTH", value: 200 },
      { key: "MAX_SMS_PER_MONTH", value: 100 },
    ],
    features: [
      { key: "APPOINTMENTS", enabled: true },
      { key: "QUEUE_MANAGEMENT", enabled: true },
      { key: "EMR", enabled: true },
      { key: "BILLING", enabled: false },
      { key: "MULTI_LOCATION", enabled: false },
      { key: "ADVANCED_REPORTS", enabled: false },
      { key: "API_ACCESS", enabled: false },
      { key: "PRIORITY_SUPPORT", enabled: false },
      { key: "CUSTOM_BRANDING", enabled: false },
      { key: "INVENTORY_MANAGEMENT", enabled: true },
      { key: "LABORATORY", enabled: false },
      { key: "RADIOLOGY", enabled: false },
    ],
  },
  {
    id: "plan-professional",
    tier: "PROFESSIONAL",
    name: "Professional",
    description:
      "Designed for busy clinics and medical centers requiring full billing, multi-room triage, diagnostics, and patient portal access.",
    isActive: true,
    sortOrder: 2,
    prices: [
      {
        id: "p-pro-m-ngn",
        interval: "MONTH",
        currency: "NGN",
        amount: 4500000,
        isActive: true,
      },
      {
        id: "p-pro-y-ngn",
        interval: "YEAR",
        currency: "NGN",
        amount: 45000000,
        isActive: true,
      },
      {
        id: "p-pro-m-usd",
        interval: "MONTH",
        currency: "USD",
        amount: 4900,
        isActive: true,
      },
      {
        id: "p-pro-y-usd",
        interval: "YEAR",
        currency: "USD",
        amount: 49000,
        isActive: true,
      },
      {
        id: "p-pro-m-gbp",
        interval: "MONTH",
        currency: "GBP",
        amount: 3900,
        isActive: true,
      },
      {
        id: "p-pro-y-gbp",
        interval: "YEAR",
        currency: "GBP",
        amount: 39000,
        isActive: true,
      },
      {
        id: "p-pro-m-eur",
        interval: "MONTH",
        currency: "EUR",
        amount: 4500,
        isActive: true,
      },
      {
        id: "p-pro-y-eur",
        interval: "YEAR",
        currency: "EUR",
        amount: 45000,
        isActive: true,
      },
      {
        id: "p-pro-m-ghs",
        interval: "MONTH",
        currency: "GHS",
        amount: 65000,
        isActive: true,
      },
      {
        id: "p-pro-y-ghs",
        interval: "YEAR",
        currency: "GHS",
        amount: 650000,
        isActive: true,
      },
      {
        id: "p-pro-m-kes",
        interval: "MONTH",
        currency: "KES",
        amount: 650000,
        isActive: true,
      },
      {
        id: "p-pro-y-kes",
        interval: "YEAR",
        currency: "KES",
        amount: 6500000,
        isActive: true,
      },
    ],
    limits: [
      { key: "MAX_STAFF", value: 25 },
      { key: "MAX_LOCATIONS", value: 3 },
      { key: "MAX_DEPARTMENTS", value: 10 },
      { key: "MAX_PATIENTS", value: 5000 },
      { key: "MAX_APPOINTMENTS_PER_MONTH", value: 3000 },
      { key: "MAX_STORAGE_GB", value: 20 },
      { key: "MAX_API_REQUESTS_PER_MONTH", value: 10000 },
      { key: "MAX_EMAILS_PER_MONTH", value: 2000 },
      { key: "MAX_SMS_PER_MONTH", value: 1000 },
    ],
    features: [
      { key: "APPOINTMENTS", enabled: true },
      { key: "QUEUE_MANAGEMENT", enabled: true },
      { key: "EMR", enabled: true },
      { key: "BILLING", enabled: true },
      { key: "MULTI_LOCATION", enabled: true },
      { key: "ADVANCED_REPORTS", enabled: true },
      { key: "API_ACCESS", enabled: false },
      { key: "PRIORITY_SUPPORT", enabled: false },
      { key: "CUSTOM_BRANDING", enabled: false },
      { key: "INVENTORY_MANAGEMENT", enabled: true },
      { key: "LABORATORY", enabled: true },
      { key: "RADIOLOGY", enabled: true },
    ],
  },
  {
    id: "plan-standard",
    tier: "STANDARD",
    name: "Standard",
    description:
      "Scale across multi-branch hospitals with high-volume lab orders, automated inventory movements, and departmental access controls.",
    isActive: true,
    sortOrder: 3,
    prices: [
      {
        id: "p-std-m-ngn",
        interval: "MONTH",
        currency: "NGN",
        amount: 9000000,
        isActive: true,
      },
      {
        id: "p-std-y-ngn",
        interval: "YEAR",
        currency: "NGN",
        amount: 90000000,
        isActive: true,
      },
      {
        id: "p-std-m-usd",
        interval: "MONTH",
        currency: "USD",
        amount: 9900,
        isActive: true,
      },
      {
        id: "p-std-y-usd",
        interval: "YEAR",
        currency: "USD",
        amount: 99000,
        isActive: true,
      },
      {
        id: "p-std-m-gbp",
        interval: "MONTH",
        currency: "GBP",
        amount: 7900,
        isActive: true,
      },
      {
        id: "p-std-y-gbp",
        interval: "YEAR",
        currency: "GBP",
        amount: 79000,
        isActive: true,
      },
      {
        id: "p-std-m-eur",
        interval: "MONTH",
        currency: "EUR",
        amount: 8900,
        isActive: true,
      },
      {
        id: "p-std-y-eur",
        interval: "YEAR",
        currency: "EUR",
        amount: 89000,
        isActive: true,
      },
      {
        id: "p-std-m-ghs",
        interval: "MONTH",
        currency: "GHS",
        amount: 130000,
        isActive: true,
      },
      {
        id: "p-std-y-ghs",
        interval: "YEAR",
        currency: "GHS",
        amount: 1300000,
        isActive: true,
      },
      {
        id: "p-std-m-kes",
        interval: "MONTH",
        currency: "KES",
        amount: 1300000,
        isActive: true,
      },
      {
        id: "p-std-y-kes",
        interval: "YEAR",
        currency: "KES",
        amount: 13000000,
        isActive: true,
      },
    ],
    limits: [
      { key: "MAX_STAFF", value: 100 },
      { key: "MAX_LOCATIONS", value: 10 },
      { key: "MAX_DEPARTMENTS", value: 50 },
      { key: "MAX_PATIENTS", value: 50000 },
      { key: "MAX_APPOINTMENTS_PER_MONTH", value: 30000 },
      { key: "MAX_STORAGE_GB", value: 200 },
      { key: "MAX_API_REQUESTS_PER_MONTH", value: 100000 },
      { key: "MAX_EMAILS_PER_MONTH", value: 20000 },
      { key: "MAX_SMS_PER_MONTH", value: 10000 },
    ],
    features: [
      { key: "APPOINTMENTS", enabled: true },
      { key: "QUEUE_MANAGEMENT", enabled: true },
      { key: "EMR", enabled: true },
      { key: "BILLING", enabled: true },
      { key: "MULTI_LOCATION", enabled: true },
      { key: "ADVANCED_REPORTS", enabled: true },
      { key: "API_ACCESS", enabled: true },
      { key: "PRIORITY_SUPPORT", enabled: true },
      { key: "CUSTOM_BRANDING", enabled: true },
      { key: "INVENTORY_MANAGEMENT", enabled: true },
      { key: "LABORATORY", enabled: true },
      { key: "RADIOLOGY", enabled: true },
    ],
  },
  {
    id: "plan-enterprise",
    tier: "ENTERPRISE",
    name: "Enterprise",
    description:
      "Custom deployment for health systems, regional hospital networks, and government health authorities with dedicated support and SLA.",
    isActive: true,
    sortOrder: 4,
    prices: [],
    limits: [
      { key: "MAX_STAFF", value: null },
      { key: "MAX_LOCATIONS", value: null },
      { key: "MAX_DEPARTMENTS", value: null },
      { key: "MAX_PATIENTS", value: null },
      { key: "MAX_APPOINTMENTS_PER_MONTH", value: null },
      { key: "MAX_STORAGE_GB", value: null },
      { key: "MAX_API_REQUESTS_PER_MONTH", value: null },
      { key: "MAX_EMAILS_PER_MONTH", value: null },
      { key: "MAX_SMS_PER_MONTH", value: null },
    ],
    features: [
      { key: "APPOINTMENTS", enabled: true },
      { key: "QUEUE_MANAGEMENT", enabled: true },
      { key: "EMR", enabled: true },
      { key: "BILLING", enabled: true },
      { key: "MULTI_LOCATION", enabled: true },
      { key: "ADVANCED_REPORTS", enabled: true },
      { key: "API_ACCESS", enabled: true },
      { key: "PRIORITY_SUPPORT", enabled: true },
      { key: "CUSTOM_BRANDING", enabled: true },
      { key: "INVENTORY_MANAGEMENT", enabled: true },
      { key: "LABORATORY", enabled: true },
      { key: "RADIOLOGY", enabled: true },
    ],
  },
];

export async function fetchPlans(): Promise<SubscriptionPlan[]> {
  try {
    const plans = await unwrapApiResponse<SubscriptionPlan[]>(
      apiClient.get("/plans"),
    );
    if (plans && plans.length > 0) {
      return plans;
    }
    return FALLBACK_PLANS;
  } catch {
    return FALLBACK_PLANS;
  }
}
export const getPlanByCurrency = async (currency: string) => {
  const { data } = await apiClient.get(`/plans/${currency}`);
  return data.data;
};
