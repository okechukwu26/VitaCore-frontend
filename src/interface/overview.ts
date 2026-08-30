import {
  PlanTier,
  SubscriptionStatus,
} from "@/components/shared/subscription-status";

export interface DashboardOverviewMetrics {
  revenue: {
    currentMonthTotal: number;
    previousMonthTotal: number;
    percentChange: number;
    currency: string;
    dailyTrend: { date: string; total: number }[];
  };
  patients: {
    totalRegistered: number;
    newThisWeek: number;
    newThisMonth: number;
    growthTrend: { date: string; count: number }[];
  };
  staff: {
    activeCount: number;
    planLimit: number;
    utilizationPercent: number;
    byRole: { role: string; count: number }[];
  };
  beds: {
    total: number;
    occupied: number;
    occupancyPercent: number;
    byWard: { ward: string; occupied: number; total: number }[];
  };
  appointments: {
    todayTotal: number;
    todayCompleted: number;
    todayPending: number;
    upcoming7Days: number;
  };
  totals: {
    locations: number;
    departments: number;
  };
  departments: {
    name: string;
    activePatients: number;
    staffCount: number;
    status: string;
  }[];
  planQuota: {
    key: string;
    current: number;
    max: number;
    percent: number;
  }[];
  recentAuditLogs: {
    id: string;
    action: string;
    actorName: string;
    target: string;
    module: "AUTH" | "CLINICAL" | "BILLING";
    occurredAt: string;
  }[];
  generatedAt: string;
  currentSubscription: {
    id: string;
    status: SubscriptionStatus;

    trialEndsAt: Date | null;
    currentPeriodEnd: Date | null;
    gracePeriodEndsAt: Date | null;
    planPrice: {
      id: string;
      currency: string;
      interval: string;
      amount: number;
    };

    plan: {
      tier: PlanTier;

      limits: {
        key: string;
        value: number | null;
      }[];

      features: {
        key: string;
        enabled: boolean;
      }[];
    };
  } | null;
}
