import { MembershipRole } from "./role";

export interface UserRole {
  id: string;
  role: {
    name: string;
    code: string;
    isSystem: boolean;
    isEditable: boolean;
    isDeletable: boolean;
    [key: string]: unknown;
  };
}

export interface User {
  email: string;
  firstName: string;
  lastName: string;
}

export interface Membership {
  id: string;
  createdAt: string;
  primaryDepartment: unknown | null;
  primaryLocation: unknown | null;
  roles: MembershipRole[];
  user: User;
}
