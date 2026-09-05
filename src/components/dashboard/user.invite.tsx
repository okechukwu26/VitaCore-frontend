import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetPaginatedInvite } from "@/hooks/query/invite";
import { useGetCurrentSubscription } from "@/hooks/query/subscription";
import { useGetMembeship } from "@/hooks/query/membership";
// import { useGetRoles } from "@/hooks/query/role"; // swap in your real roles source

import { SubscriptionUsageCard } from "./_components/user/subscriptionUsageCard";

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

// Placeholder until roles come from an endpoint — the dialog and the
// role filter both need the full list, not just what's on the members
// already loaded.
const roles: Role[] = [];

const UsersPage = () => {
  const [tab, setTab] = useState("users");

  const {
    data: memberData,
    query: memberQuery,
    updateQuery: updateMemberQuery,
  } = useGetMembeship();
  const {
    data: inviteData,
    query: inviteQuery,
    updateQuery: updateInviteQuery,
    refetch,
  } = useGetPaginatedInvite();
  const { data: subscription } = useGetCurrentSubscription();
  const { data: roles } = useRolesQuery();
  const allRoles = roles as Role[];

  const members = (memberData?.data?.result ?? []) as MembershipWithUser[];
  const invites = (inviteData?.data.result ?? []) as InviteWithEmail[];

  const seatUsage = getSeatUsage(subscription, members, invites);

  const handleInvite = (invites: any) => {};

  return (
    <div className="min-h-screen">
      <div className="rounded-3xl p-3 sm:p-5">
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm sm:p-6">
          <SubscriptionUsageCard
            subscription={subscription}
            usage={seatUsage}
          />

          <Tabs value={tab} onValueChange={setTab}>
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
                <InviteUserDialog
                  roles={allRoles}
                  disabled={seatUsage.isExhausted}
                  onInvite={handleInvite}
                  refetch={refetch}
                />
              )}
            </div>

            <TabsContent value="users" className="mt-0">
              <MembersTab
                members={members}
                roles={allRoles}
                query={memberQuery}
                updateQuery={updateMemberQuery}
              />
            </TabsContent>

            <TabsContent value="invites" className="mt-0">
              <InvitesTab
                invites={invites}
                query={inviteQuery}
                updateQuery={updateInviteQuery}
                refetch={refetch}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
