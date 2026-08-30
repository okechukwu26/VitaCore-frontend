import { memo, useCallback, useMemo, useState } from "react";
import { Activity, Clock } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardOverviewMetrics } from "@/interface/overview";

type AuditFilter = "ALL" | "AUTH" | "CLINICAL" | "BILLING";
const FILTERS: AuditFilter[] = ["ALL", "CLINICAL", "BILLING", "AUTH"];

interface AuditLogFeedProps {
  logs: DashboardOverviewMetrics["recentAuditLogs"];
}

function AuditLogFeedImpl({ logs }: AuditLogFeedProps) {
  const [filter, setFilter] = useState<AuditFilter>("ALL");

  const filteredLogs = useMemo(
    () => (filter === "ALL" ? logs : logs.filter((l) => l.module === filter)),
    [logs, filter],
  );

  const handleFilterClick = useCallback((f: AuditFilter) => setFilter(f), []);

  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle className="text-sm font-bold">
              System Audit Logs & Regulatory Event Feed
            </CardTitle>
            <CardDescription className="text-xs">
              Cryptographically tracked clinical encounters, role assignments,
              and financial transactions
            </CardDescription>
          </div>
          <div className="inline-flex rounded-xl border border-border/60 bg-muted/40 p-1">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => handleFilterClick(f)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                  filter === f
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="divide-y divide-border/40 overflow-hidden rounded-xl border border-border/40 bg-background/40">
          {filteredLogs.length === 0 && (
            <p className="p-4 text-center text-xs text-muted-foreground">
              No events for this filter.
            </p>
          )}
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between p-3 text-xs hover:bg-muted/20 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Activity className="size-3.5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{log.action}</p>
                  <p className="text-[11px] text-muted-foreground">
                    by{" "}
                    <span className="font-medium text-foreground">
                      {log.actorName}
                    </span>{" "}
                    • {log.target}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground uppercase">
                  {log.module}
                </span>
                <span className="flex items-center text-[11px]">
                  <Clock className="size-3 mr-1 opacity-70" />
                  {new Date(log.occurredAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export const AuditLogFeed = memo(AuditLogFeedImpl);
