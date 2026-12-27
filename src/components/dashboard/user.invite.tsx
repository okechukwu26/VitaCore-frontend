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

const TAB_LIST =
  "h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b bg-transparent p-0";
const TAB_TRIGGER =
  "-mb-px h-10 flex-none gap-2 rounded-none border-0 border-b-2 border-transparent bg-transparent px-4 text-sm font-medium text-muted-foreground shadow-none hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent";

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
    isLoading: isMembersLoading,
    isFetching: isMembersFetching,
  } = useGetMembeship();
  const {
    data: inviteData,
    query: inviteQuery,
    updateQuery: updateInviteQuery,
    refetch,
    isLoading: isInvitesLoading,
    isFetching: isInvitesFetching,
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
  const handleInvite = (invites: any) => { };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Users and invitations
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage staff accounts and roles, and invite new people to your
            organization.
          </p>
        </div>

        {tab === "invites" && (
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center [&>button]:h-10 [&>button]:w-full sm:[&>button]:h-9 sm:[&>button]:w-auto">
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
      </header>

      <SubscriptionUsageCard subscription={subscription} usage={seatUsage} />

      <Tabs
        value={tab}
        onValueChange={(e) => setTab(e as "users" | "invites")}
        className="flex w-full min-w-0 flex-col gap-4"
      >
        <TabsList className={TAB_LIST}>
          <TabsTrigger value="users" className={TAB_TRIGGER}>
            Users
            <span className="text-xs tabular-nums text-muted-foreground">
              {memberTotal}
            </span>
          </TabsTrigger>
          <TabsTrigger value="invites" className={TAB_TRIGGER}>
            Invites
            <span className="text-xs tabular-nums text-muted-foreground">
              {inviteTotal}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="w-full min-w-0 flex-none space-y-4">
          <MembersTab
            members={members}
            roles={allRoles}
            query={memberQuery}
            updateQuery={updateMemberQuery}
            refetch={handleRefetch}
            isLoading={isMembersLoading || isMembersFetching}
          />
          <AppPagination
            page={memberQuery.page}
            limit={memberQuery.limit}
            total={memberTotal}
            onPageChange={(page) => updateMemberQuery({ page })}
          />
        </TabsContent>

        <TabsContent
          value="invites"
          className="w-full min-w-0 flex-none space-y-4"
        >
          <InvitesTab
            invites={invites}
            query={inviteQuery}
            updateQuery={updateInviteQuery}
            refetch={handleRefetch}
            isLoading={isInvitesLoading || isInvitesFetching}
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
  );
};

export default UsersPage;