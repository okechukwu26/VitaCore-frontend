export interface RolePermission {
  permission: Permission;
  id: string;
  code: string;
  name: string;
  module: string;
  resource: string;
  action: string;
  group: string;
}
export interface Permission {
  action: string;
  description: string;
  group: string;
  id: string;
  module: string;
  name: string;
  resource: string;
  code: string;
}
export interface Role {
  id: string;
  code: string;
  name: string;
  description: string;
  isSystem: boolean;
  rolePermission: RolePermission[];
  rolePermissions?: RolePermission[];
}

export interface MembershipRole {
  id: string;
  membershipId: string;
  roleId: string;
  createdAt: string;
  role: Role;
  isSystem: boolean;
  isEditable: boolean;
  isDeletable: boolean;
  permissions: RolePermission[];
}

export interface Membership {
  id: string;
  userId?: string;
  type?: string;
  status?: string;
  primaryDepartmentId?: string;
  primaryLocationId?: string;
  deactivatedBy: {
    firstName: string;
    lastName: string;
  };
  deactivatedAt: Date;

  roles: MembershipRole[];
}
