"use client";

import { useState } from "react";
import { CalendarOff, Plus, ShieldCheck, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useLeaveRequestsQuery,
  useMyLeaveRequestsQuery,
} from "@/hooks/query/leave";
import type { LeaveRequestRecord } from "@/lib/api/leave";
import { CancelLeaveDialog } from "./_components/rota/leave/cancelLeaveDialog";
import { LeaveFilters } from "./_components/rota/leave/leaveFilters";
import { MyLeaveList } from "./_components/rota/leave/myLeaveList";
import { RequestLeaveDialog } from "./_components/rota/leave/requestLeaveDialog";
import { ReviewLeaveDialog } from "./_components/rota/leave/reviewLeaveDialog";
import { StaffLeaveTable } from "./_components/rota/leave/staffLeaveTable";
import type { LeaveTab } from "./_components/rota/leave/leave-utils";
import { useLeaveFilters } from "./_components/rota/leave/useLeaveFilters";

export function LeaveRequestsView({
  defaultTab = "mine",
}: {
  defaultTab?: LeaveTab;
}) {
  const [tab, setTab] = useState<LeaveTab>(defaultTab);
  const f = useLeaveFilters();

  const [requesting, setRequesting] = useState(false);
  const [reviewing, setReviewing] = useState<LeaveRequestRecord | null>(null);
  const [cancelling, setCancelling] = useState<LeaveRequestRecord | null>(null);

  const my = useMyLeaveRequestsQuery(f.myParams);
  const all = useLeaveRequestsQuery(f.manageParams);
  const myLeaves = my.data?.items ?? [];
  const allLeaves = all.data?.items ?? [];
  const pendingCount = allLeaves.filter((l) => l.status === "PENDING").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <CalendarOff className="h-6 w-6 text-primary" />
            <span>Leave Requests & Absence Management</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Submit leave applications, track clearance progress, and manage
            departmental staffing cover.
          </p>
        </div>
        <Button
          onClick={() => setRequesting(true)}
          className="gap-2 font-semibold shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span>Apply for Leave</span>
        </Button>
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as LeaveTab)}
        className="space-y-4"
      >
        <TabsList className="bg-muted/60 p-1">
          <TabsTrigger value="mine" className="gap-2">
            <User className="h-4 w-4" />
            <span>My Leave Requests</span>
            {myLeaves.length > 0 && (
              <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px]">
                {myLeaves.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="manage" className="gap-2">
            <ShieldCheck className="h-4 w-4" />
            <span>Staff Leave Approvals</span>
            {pendingCount > 0 && (
              <Badge className="ml-1 bg-amber-500 px-1.5 py-0 text-[10px] text-white">
                {pendingCount} pending
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <LeaveFilters
          showFacility={tab === "manage"}
          filters={f.filters}
          onChange={f.setFilter}
        />

        <TabsContent value="mine" className="space-y-4">
          <MyLeaveList
            leaves={myLeaves}
            loading={my.isLoading}
            onApply={() => setRequesting(true)}
            onCancel={setCancelling}
          />
        </TabsContent>

        <TabsContent value="manage" className="space-y-4">
          <StaffLeaveTable
            leaves={allLeaves}
            loading={all.isLoading}
            onReview={setReviewing}
          />
        </TabsContent>
      </Tabs>

      {requesting && <RequestLeaveDialog onClose={() => setRequesting(false)} />}
      {reviewing && (
        <ReviewLeaveDialog leave={reviewing} onClose={() => setReviewing(null)} />
      )}
      {cancelling && (
        <CancelLeaveDialog leave={cancelling} onClose={() => setCancelling(null)} />
      )}
    </div>
  );
}