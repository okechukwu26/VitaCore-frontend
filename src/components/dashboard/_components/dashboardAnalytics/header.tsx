import { memo, useCallback } from "react";
import { Download, Stethoscope, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface DashboardHeaderProps {
  facilityId: string;
  onInviteStaff: () => void;
}

function DashboardHeaderImpl({
  facilityId,
  onInviteStaff,
}: DashboardHeaderProps) {
  const handleExport = useCallback(() => {
    toast.success("Compliance Audit Log (HIPAA) exported as CSV");
  }, []);

  const handleInviteStaff = useCallback(() => {}, []);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="border-primary bg-accent text-primary"
          >
            <Stethoscope className="size-3.5 mr-1" />
            Executive Administrator Workspace
          </Badge>
          <span className="text-xs text-muted-foreground font-medium">
            Facility ID: {facilityId}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl text-foreground">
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
          className="rounded-lg border-border text-xs"
          onClick={handleExport}
        >
          <Download className="size-3.5 mr-1.5" />
          <span>Export Audit Log</span>
        </Button>

        <Button
          size="sm"
          className="rounded-lg bg-primary text-primary-foreground font-semibold text-xs"
          onClick={onInviteStaff}
        >
          <UserPlus className="size-3.5 mr-1.5" />
          <span>Invite Staff</span>
        </Button>
      </div>
    </div>
  );
}

export const DashboardHeader = memo(DashboardHeaderImpl);
