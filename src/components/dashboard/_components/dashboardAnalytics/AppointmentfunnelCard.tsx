import { memo } from "react";
import { CalendarClock, CheckCircle2, Clock } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardOverviewMetrics } from "@/interface/overview";

interface AppointmentFunnelCardProps {
  appointments: DashboardOverviewMetrics["appointments"];
}

function AppointmentFunnelCardImpl({
  appointments,
}: AppointmentFunnelCardProps) {
  return (
    <Card className="glass-card border-border/60 bg-card/70 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-sm font-bold">
          Today's Appointments
        </CardTitle>
        <CardDescription className="text-xs">
          Live clinical scheduling funnel
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between rounded-lg bg-background/50 border border-border/40 p-2.5">
          <span className="flex items-center text-xs font-medium text-foreground">
            <CalendarClock className="size-3.5 mr-1.5 text-sky-500" />
            Total Today
          </span>
          <span className="text-sm font-bold text-foreground">
            {appointments.todayTotal}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-background/50 border border-border/40 p-2.5">
          <span className="flex items-center text-xs font-medium text-foreground">
            <CheckCircle2 className="size-3.5 mr-1.5 text-emerald-500" />
            Completed
          </span>
          <span className="text-sm font-bold text-foreground">
            {appointments.todayCompleted}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-background/50 border border-border/40 p-2.5">
          <span className="flex items-center text-xs font-medium text-foreground">
            <Clock className="size-3.5 mr-1.5 text-amber-500" />
            Pending
          </span>
          <span className="text-sm font-bold text-foreground">
            {appointments.todayPending}
          </span>
        </div>
        <p className="pt-1 text-[11px] text-muted-foreground">
          {appointments.upcoming7Days} appointments scheduled in the next 7 days
        </p>
      </CardContent>
    </Card>
  );
}

export const AppointmentFunnelCard = memo(AppointmentFunnelCardImpl);
