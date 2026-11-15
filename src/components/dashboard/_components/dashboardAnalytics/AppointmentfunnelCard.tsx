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
    <Card className="border-border bg-card/70">
      <CardHeader>
        <CardTitle className="text-sm font-bold">
          Today's Appointments
        </CardTitle>
        <CardDescription className="text-xs">
          Live clinical scheduling funnel
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between rounded-lg bg-background border border-border/40 p-2.5">
          <span className="flex items-center text-xs font-medium text-foreground">
            <CalendarClock className="size-3.5 mr-1.5 text-info" />
            Total Today
          </span>
          <span className="text-sm font-bold text-foreground">
            {appointments.todayTotal}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-background border border-border/40 p-2.5">
          <span className="flex items-center text-xs font-medium text-foreground">
            <CheckCircle2 className="size-3.5 mr-1.5 text-success" />
            Completed
          </span>
          <span className="text-sm font-bold text-foreground">
            {appointments.todayCompleted}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-background border border-border/40 p-2.5">
          <span className="flex items-center text-xs font-medium text-foreground">
            <Clock className="size-3.5 mr-1.5 text-warning" />
            Pending
          </span>
          <span className="text-sm font-bold text-foreground">
            {appointments.todayPending}
          </span>
        </div>
        <p className="pt-1 text-xs text-muted-foreground">
          {appointments.upcoming7Days} appointments scheduled in the next 7 days
        </p>
      </CardContent>
    </Card>
  );
}

export const AppointmentFunnelCard = memo(AppointmentFunnelCardImpl);
