import type { Subscription } from "./types";
import type { SeatUsage } from "./util";
import { Badge } from "@/components/ui/badge";

export function SubscriptionUsageCard({
  subscription,
  usage,
}: {
  subscription?: Subscription | null;
  usage: SeatUsage;
}) {
  if (!subscription) return null;

  const { limit, used, remaining, isExhausted } = usage;
  const pct = limit ? Math.min((used / limit) * 100, 100) : 0;

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-lg border border-border bg-muted p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <p className="font-semibold text-foreground">
            {subscription.plan.name}
          </p>
          <Badge
            variant="outline"
            className="rounded-full border-border bg-card text-xs font-medium text-muted-foreground"
          >
            {subscription.plan.tier}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {limit === null
            ? `${used} staff member${used === 1 ? "" : "s"} · unlimited seats`
            : `${used} of ${limit} staff seats used`}
        </p>
      </div>

      {limit !== null && (
        <div className="w-full sm:w-56">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full ${isExhausted ? "bg-destructive-subtle" : "bg-info-subtle"}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p
            className={`mt-1 text-xs ${isExhausted ? "text-destructive" : "text-muted-foreground"}`}
          >
            {isExhausted
              ? "No seats left on your plan"
              : `${remaining} seat${remaining === 1 ? "" : "s"} remaining`}
          </p>
        </div>
      )}
    </div>
  );
}
