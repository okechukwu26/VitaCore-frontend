import { MembershipRole } from "@/interface/role";
import { Subscription } from "@/interface/subscription";

import type { Membership as BaseMembership } from "@/interface/role";
import type { Invite as BaseInvite } from "@/interface/invite";

/**
 * The Membership/Invite models you shared don't carry the display fields
 * (name/email) the UI needs — they're presumably nested under a `user`
 * relation on the real API response. Adjust the shape below to match
 * whatever your `useGetMembeship` / `useGetPaginatedInvite` hooks
 * actually return.
 */
export interface MembershipWithUser extends BaseMembership {
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };

  joinedAt?: string;
}

export interface InviteWithEmail extends BaseInvite {
  email?: string;
  invitedAt?: string;
  expiresAt?: string;
}

export type { MembershipRole, Subscription };

/**
 * The key inside `SubscriptionPlan.limits` that caps how many staff
 * members can be invited. Rename to match your backend's actual key.
 */
export const MAX_STAFF = "MAX_STAFF";
