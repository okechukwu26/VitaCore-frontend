import { MembershipRole, Role } from "./role";

export interface Invite {
  id: string;
  firstName: string;
  lastName: string;
  status: string;
  invitedBy: {
    firstName: string;
    lastName: string;
  };
  roles: MembershipRole[];
  deletedAt: string;
  revokedBy: {
    firstName: true;
    lastName: true;
    email: true;
  };
}

export interface AcceptInvite {
  rawToken: string;
  password: string;
}
interface MembershipInviteRole {
  id: string;

  membershipInviteId: string;

  roleId: string;

  locationId: string;

  createdAt: string;
  role: {
    name: string;
    code: string;
  };
}

interface InvitedBy {
  firstName: string;

  lastName: string;
}

interface InviteTenant {
  name: string;
}

export interface IVerifyInviteResponse {
  id: string;

  tenantId: string;

  email: string;

  type: string;

  roles: MembershipInviteRole[];

  status: string;

  firstName: string;

  lastName: string;

  tokenHash: string;

  invitedById: string;

  expiresAt: string;

  acceptedAt: string | null;

  rejectedAt: string | null;

  acceptedById: string | null;

  membershipId: string | null;

  createdAt: string;

  updatedAt: string;

  deletedAt: string | null;

  invitedBy: InvitedBy;

  tenant: InviteTenant;
}

import { z } from "zod";

export const acceptInviteSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
    rawToken: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>;
