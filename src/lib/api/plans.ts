import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export type PlanPrice = {
  id: string;
  interval: "MONTH" | "YEAR";
  currency: "NGN" | "USD" | "EUR" | "GBP" | "CAD" | "AUD" | "ZAR" | "GHS" | "KES";
  amount: number;
  isActive: boolean;
};

export type PlanLimit = { id?: string; key: string; value: number | null };
export type PlanFeature = { id?: string; key: string; enabled: boolean };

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

export async function fetchPlans(): Promise<SubscriptionPlan[]> {
  return unwrapApiResponse<SubscriptionPlan[]>(apiClient.get("/plans"));
}

export async function getPlanByCurrency(currency: string) {
  const { data } = await apiClient.get(`/plans/${currency}`);
  return data.data;
}
