import { memo, useCallback } from "react";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { toast } from "sonner";
import { DashboardOverviewMetrics } from "@/interface/overview";
import {
  getStatusBadgeStyle,
  getTierBadgeStyle,
} from "@/components/shared/subscription-status";

interface SubscriptionQuotaCardProps {
  planQuota: DashboardOverviewMetrics["planQuota"];
  subscription: DashboardOverviewMetrics["currentSubscription"];
}

function SubscriptionQuotaCardImpl({
  planQuota,
  subscription,
}: SubscriptionQuotaCardProps) {
  const tierStyle = getTierBadgeStyle(subscription?.plan?.tier!);
  const statusStyle = getStatusBadgeStyle(subscription?.status!);

  const handleUpgradeClick = useCallback(() => {
    toast.info("Opening Subscription Upgrade Portal...");
  }, []);

  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-bold">
            Subscription & Quota Utilization
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <Badge
              variant="outline"
              className={`text-[10px] font-semibold ${tierStyle.className}`}
            >
              {tierStyle.label} Tier
            </Badge>
            <Badge
              variant="outline"
              className={`text-[10px] font-semibold ${statusStyle.className}`}
            >
              {statusStyle.label}
            </Badge>
          </div>
        </div>
        <CardDescription className="text-xs">
          Live consumption against tenant tier entitlements.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {planQuota.map((l) => (
          <div key={l.key} className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-foreground">{l.key}</span>
              <span className="text-muted-foreground">
                {l.current ?? "—"} / {l.max ?? "—"} ({l.percent ?? 0}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500 transition-all duration-500"
                style={{ width: `${Math.min(l.percent ?? 0, 100)}%` }}
              />
            </div>
          </div>
        ))}
        <div className="pt-3 border-t border-border/40">
          <Button
            variant="outline"
            size="sm"
            className="w-full rounded-xl text-xs"
            onClick={handleUpgradeClick}
          >
            <span>Upgrade Plan Tier</span>
            <ArrowUpRight className="size-3.5 ml-1.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export const SubscriptionQuotaCard = memo(SubscriptionQuotaCardImpl);
