"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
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

const TAB_LIST =
  "h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b bg-transparent p-0";
const TAB_TRIGGER =
  "-mb-px h-10 flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-4 text-sm font-medium text-muted-foreground shadow-none hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent";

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
      {/* Page header */}
      <header className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Leave requests
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Apply for leave, track approval status, and review requests from
            your staff.
          </p>
        </div>
        <Button
          onClick={() => setRequesting(true)}
          className="h-10 w-full sm:h-9 sm:w-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          Apply for leave
        </Button>
      </header>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as LeaveTab)}
        className="flex w-full min-w-0 flex-col gap-4"
      >
        <TabsList className={TAB_LIST}>
          <TabsTrigger value="mine" className={`${TAB_TRIGGER} gap-2`}>
            My requests
            {myLeaves.length > 0 && (
              <span className="rounded-md bg-muted px-1.5 text-xs font-medium tabular-nums text-muted-foreground">
                {myLeaves.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="manage" className={`${TAB_TRIGGER} gap-2`}>
            Staff approvals
            {pendingCount > 0 && (
              <span className="rounded-md bg-warning-subtle px-1.5 text-xs font-medium tabular-nums text-warning">
                {pendingCount} pending
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <LeaveFilters
          showFacility={tab === "manage"}
          filters={f.filters}
          onChange={f.setFilter}
        />

        <TabsContent value="mine" className="w-full min-w-0 flex-none">
          <MyLeaveList
            leaves={myLeaves}
            loading={my.isLoading}
            onApply={() => setRequesting(true)}
            onCancel={setCancelling}
          />
        </TabsContent>

        <TabsContent value="manage" className="w-full min-w-0 flex-none">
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