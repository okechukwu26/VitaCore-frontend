import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetPaginatedInvite } from "@/hooks/query/invite";
import { useGetCurrentSubscription } from "@/hooks/query/subscription";
import { useGetActiveSeat, useGetMembeship } from "@/hooks/query/membership";

import { SubscriptionUsageCard } from "./_components/user/subscriptionUsageCard";
import { AppPagination } from "./_components/AppPagination";

import { MembersTab } from "./_components/user/MembershipTab";
import { InvitesTab } from "./_components/user/InvitesTab";
import { getSeatUsage } from "./_components/user/util";
import type {
  MembershipWithUser,
  InviteWithEmail,
} from "./_components/user/types";
import { Role } from "@/interface/role";
import { InviteUserDialog } from "./_components/user/InviteUsageDialog";
import { useRolesQuery } from "@/hooks";
import { BulkInviteDialog } from "./_components/user/BulkInviteDialog";

interface UsersPageProps {
  defaultTab?: "users" | "invites";
}

const UsersPage = ({ defaultTab = "users" }: UsersPageProps) => {
  const [tab, setTab] = useState<"users" | "invites">(defaultTab);

  const {
    data: memberData,
    query: memberQuery,
    updateQuery: updateMemberQuery,
    refetch: memberRefetch,
  } = useGetMembeship();
  const {
    data: inviteData,
    query: inviteQuery,
    updateQuery: updateInviteQuery,
    refetch,
  } = useGetPaginatedInvite();
  const { data: subscription } = useGetCurrentSubscription();
  const { data: activeSeat, refetch: activeSeatRefetch } = useGetActiveSeat();

  const { data: roles } = useRolesQuery();
  const allRoles = (roles ?? []) as Role[];

  const memberTotal = memberData?.data?.totalInDb ?? 0;

  const inviteTotal = inviteData?.data?.totalInDb ?? 0;

  const members = (memberData?.data?.result ?? []) as MembershipWithUser[];
  const invites = (inviteData?.data?.result ?? []) as InviteWithEmail[];

  const seatUsage = getSeatUsage(subscription, Number(activeSeat ?? 0));
  const handleRefetch = () => {
    memberRefetch();
    refetch();
    activeSeatRefetch();
  };
  const handleInvite = (invites: any) => {};

  return (
    <div className="min-h-screen">
      <div className="rounded-3xl p-3 sm:p-5">
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm sm:p-6">
          <SubscriptionUsageCard
            subscription={subscription}
            usage={seatUsage}
          />

          <Tabs
            value={tab}
            onValueChange={(e) => setTab(e as "users" | "invites")}
          >
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <TabsList className="rounded-xl bg-slate-100 p-1">
                <TabsTrigger value="users" className="rounded-lg px-4">
                  Users
                </TabsTrigger>
                <TabsTrigger value="invites" className="rounded-lg px-4">
                  Invites
                </TabsTrigger>
              </TabsList>

              {tab === "invites" && (
                <div className="flex flex-wrap gap-2">
                  <BulkInviteDialog
                    roles={allRoles}
                    disabled={seatUsage.isExhausted}
                    refetch={handleRefetch}
                  />
                  <InviteUserDialog
                    roles={allRoles}
                    disabled={seatUsage.isExhausted}
                    onInvite={handleInvite}
                    refetch={handleRefetch}
                  />
                </div>
              )}
            </div>

            <TabsContent value="users" className="mt-0">
              <MembersTab
                members={members}
                roles={allRoles}
                query={memberQuery}
                updateQuery={updateMemberQuery}
                refetch={handleRefetch}
              />
              <AppPagination
                page={memberQuery.page}
                limit={memberQuery.limit}
                total={memberTotal}
                onPageChange={(page) => updateMemberQuery({ page })}
              />
            </TabsContent>

            <TabsContent value="invites" className="mt-0">
              <InvitesTab
                invites={invites}
                query={inviteQuery}
                updateQuery={updateInviteQuery}
                refetch={handleRefetch}
              />
              <AppPagination
                page={inviteQuery.page}
                limit={inviteQuery.limit}
                total={inviteTotal}
                onPageChange={(page) => updateInviteQuery({ page })}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
