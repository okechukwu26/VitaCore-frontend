export interface IAssignRole {
  membershipId: string;
  roleId: string;
}

export interface IChangeRole {
  fromRoleId: string;
  toRoleId: string;
  membershipId: string;
}
