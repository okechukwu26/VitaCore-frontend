"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth-store";
import { useGetDashboardAnalytic } from "@/hooks/query/analytic";
import { DashboardSkeleton } from "./_components/dashboardAnalytics/DashboardSkeleton";
import { DashboardHeader } from "./_components/dashboardAnalytics/header";
import { KeyMetricsGrid } from "./_components/dashboardAnalytics/KeyMetricGrid";
import { TotalsGrid } from "./_components/dashboardAnalytics/TotalGrid";
import { RevenueTrendChart } from "./_components/dashboardAnalytics/RevenueTrendCard";
import { PatientGrowthChart } from "./_components/dashboardAnalytics/PatientgrowthChart";
import { SubscriptionQuotaCard } from "./_components/dashboardAnalytics/SubscriptionQuoteCard";
import { StaffByRoleCard } from "./_components/dashboardAnalytics/StaffByRole";
import { AppointmentFunnelCard } from "./_components/dashboardAnalytics/AppointmentfunnelCard";
import { DepartmentsGrid } from "./_components/dashboardAnalytics/DepartmentGrid";
import { BedOccupancyCard } from "./_components/dashboardAnalytics/BedoccupancyCard";
import { AuditLogFeed } from "./_components/dashboardAnalytics/AuditLogFeed";

interface AdminDashboardViewProps {
  onInviteStaff: () => void;
}

export function AdminDashboardView({ onInviteStaff }: AdminDashboardViewProps) {
  const state = useAuthStore((state) => state);

  const { data, isLoading, isError, refetch } = useGetDashboardAnalytic();

  if (isLoading) return <DashboardSkeleton />;

  if (isError || !data) {
    return (
      <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-sm font-medium text-foreground">
            Couldn't load dashboard data.
          </p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const currencySymbol = data.revenue.currency === "NGN" ? "₦" : "$";

  return (
    <div className="space-y-8 pb-10">
      <DashboardHeader
        facilityId={state.tenant?.slug ?? "vitalcore-main"}
        onInviteStaff={onInviteStaff}
      />

      <KeyMetricsGrid
        revenue={data.revenue}
        patients={data.patients}
        staff={data.staff}
        beds={data.beds}
      />

      <TotalsGrid
        locations={data.totals.locations}
        departments={data.totals.departments}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueTrendChart
          dailyTrend={data.revenue.dailyTrend}
          currencySymbol={currencySymbol}
        />
        <PatientGrowthChart growthTrend={data.patients.growthTrend} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <SubscriptionQuotaCard
          planQuota={data.planQuota}
          subscription={data.currentSubscription}
        />
        <StaffByRoleCard
          byRole={data.staff.byRole}
          activeCount={data.staff.activeCount}
        />
        <AppointmentFunnelCard appointments={data.appointments} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <DepartmentsGrid departments={data.departments} />
        <BedOccupancyCard byWard={data.beds.byWard} />
      </div>

      <AuditLogFeed logs={data.recentAuditLogs} />
    </div>
  );
}
