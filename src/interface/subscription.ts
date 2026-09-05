export interface SubscriptionLimit {
  key: string;
  value: number;
}

export interface SubscriptionFeature {
  key: string;
  enabled: boolean;
}

export interface SubscriptionPlan {
  tier: string;
  name: string;
  limits: SubscriptionLimit[];
  features: SubscriptionFeature[];
}

export interface SubscriptionPlanPrice {
  id: string;
  planId: string;
  amount: number;
  currency: string;
  interval: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  tenantId: string;
  planId: string;
  planPriceId: string;
  status: string;
  startedAt: string;
  trialEndsAt: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  cancelAt: string | null;
  canceledAt: string | null;
  deactivatedAt: string | null;
  endedAt: string | null;
  failedPaymentCount: number;
  paymentProvider: string;
  createdAt: string;
  updatedAt: string;
  pendingChangeType: string;
  pendingEffectiveAt: string | null;
  pendingPlanId: string | null;
  pendingPlanPriceId: string | null;
  gracePeriodEndsAt: string | null;
  renewalAttempts: number;
  nextRenewalAttemptAt: string | null;
  plan: SubscriptionPlan;
  planPrice: SubscriptionPlanPrice;
}
