import { memo, useCallback } from "react";
import { Download, Stethoscope, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface DashboardHeaderProps {
  facilityId: string;
}

function DashboardHeaderImpl({ facilityId }: DashboardHeaderProps) {
  const handleExport = useCallback(() => {
    toast.success("Compliance Audit Log (HIPAA) exported as CSV");
  }, []);

  const handleInviteStaff = useCallback(() => {
    toast.info("Opening Staff Invite Modal...");
  }, []);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 text-primary"
          >
            <Stethoscope className="size-3.5 mr-1" />
            Executive Administrator Workspace
          </Badge>
          <span className="text-xs text-muted-foreground font-medium">
            Facility ID: {facilityId}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
          Hospital Operations & Multi-Tenant Control
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Real-time telemetry, clinical queue metrics, staff quotas, and audit
          governance.
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <Button
          size="sm"
          variant="outline"
          className="rounded-xl border-border/80 text-xs"
          onClick={handleExport}
        >
          <Download className="size-3.5 mr-1.5" />
          <span>Export Audit Log</span>
        </Button>

        <Button
          size="sm"
          className="rounded-xl bg-gradient-to-r from-sky-600 via-teal-600 to-emerald-600 text-white font-semibold shadow-md text-xs"
          onClick={handleInviteStaff}
        >
          <UserPlus className="size-3.5 mr-1.5" />
          <span>Invite Staff</span>
        </Button>
      </div>
    </div>
  );
}

export const DashboardHeader = memo(DashboardHeaderImpl);
