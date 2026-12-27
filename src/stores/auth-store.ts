"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  LoginResult,
  PatientLoginResult,
  PatientRegisterResult,
} from "@/lib/api/auth";
import { isTrialExpired as checkTrialExpired } from "@/lib/subscription-utils";

type AuthUser = LoginResult["user"];
type AuthTenant = LoginResult["tenant"];
type AuthMember = LoginResult["member"];
type AuthRole = LoginResult["role"];
type AuthStaff = LoginResult["staffProfile"];

export type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  tenant: AuthTenant | null;
  staff: AuthStaff | null;
  member: AuthMember | null;
  role: AuthRole | null; // may contain multiple MembershipRole entries
  permissions: Set<string>; // union of permissions across ALL roles
  account: {
    id: string;
    email: string;
    status: string;
    patientId?: string;
    tenantId?: string;
    hasChangePassword: boolean;
  } | null;
  patient: {
    id: string;
    medicalRecordNo: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    tenantId: string;
    bloodGroup?: string;
    genotype?: string;
  } | null;

  previewRoleId: string | null;

  setSession: (session: LoginResult) => void;
  setPatientSession: (
    session: PatientLoginResult | PatientRegisterResult,
  ) => void;

  updatePatientAccount: () => void;
  updateUser: () => void;
  updateUserProfileImage: (profileUrl: string | null) => void;
  updateTenantSubscription: (subscription: any) => void;
  setPreviewRoleId: (roleId: string | null, permissions: string[]) => void;
  clearSession: () => void;
  isActive: boolean;
  isAuthenticated: () => boolean;
  isPatient: () => boolean;
  getDisplayRoleLabel: () => string;
  getRoleNames: () => string[];
  hasPermission: (permissionCode: string) => boolean;
  hasAnyPermission: (permissionCodes: string[]) => boolean;
  isOwner: () => boolean;
  isOwnerOrAdmin: () => boolean;
  isTrialExpired: () => boolean;
  setTokens: (accessToken: string, refreshToken?: string) => void;
  clearAuth: () => void;
};

function extractPermissions(roles: AuthRole | null): Set<string> {
  const roleArray = (roles || []) as any[];
  const codes = new Set<string>();

  // Union across every MembershipRole — a member with Doctor + Ward Manager
  // gets the combined permission set of both.
  for (const r of roleArray) {
    const perms =
      r.role?.rolePermissions || r.role?.permissions || r.permissions || [];
    for (const p of perms) {
      const code = p.permission?.code || p.code || p.permissionCode;
      if (code) codes.add(code);
    }
  }

  return codes;
}

function extractRoleNames(roles: AuthRole | null): string[] {
  const roleArray = (roles || []) as any[];
  const names = roleArray
    .map((r) => r.role?.name || r.name)
    .filter((name): name is string => Boolean(name));
  // Dedupe — a role assigned at two different locations shouldn't show twice.
  return Array.from(new Set(names));
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      staff: null,
      tenant: null,
      member: null,
      role: null,
      permissions: new Set(),
      isActive: false,
      account: null,
      patient: null,
      previewRoleId: null,
      setTokens: (accessToken, refreshToken) =>
        set((state) => ({
          accessToken,
          refreshToken: refreshToken ?? state.refreshToken,
        })),
      clearAuth: () => set({ accessToken: null, refreshToken: null }),

      setSession: (session) =>
        set({
          accessToken: session.token,
          refreshToken: session.refreshToken,
          user: session.user,
          tenant: session.tenant,
          member: session.member,
          staff: session.staffProfile,
          isActive: session.member.status === "ACTIVE",
          role: session.role,
          permissions: extractPermissions(session.role),
          account: null,
          patient: null,
          previewRoleId: null,
        }),

      setPatientSession: (session) => {
        set({
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
          account: session.account as any,
          patient: session.patient as any,
          tenant: "tenant" in session ? (session.tenant as any) : null,
          user: null,
          staff: null,
          member: null,
          role: null,
          permissions: new Set(),
          previewRoleId: null,
        });
      },
      updatePatientAccount: () =>
        set((state) => ({
          account: state.account
            ? { ...state.account, hasChangePassword: true }
            : state.account,
        })),
      updateUser: () =>
        set((state) => ({
          user: state.user
            ? { ...state.user, hasChangePassword: true }
            : state.user,
        })),
      updateUserProfileImage: (profileUrl: string | null) =>
        set((state) => ({
          user: state.user ? { ...state.user, profileUrl } : state.user,
        })),
      updateTenantSubscription: (subscription: any) =>
        set((state) => ({
          tenant: state.tenant
            ? { ...state.tenant, currentSubscription: subscription }
            : state.tenant,
        })),

      setPreviewRoleId: (roleId, permissions) =>
        set({
          previewRoleId: roleId,
          permissions: roleId
            ? new Set(permissions)
            : extractPermissions(get().role),
        }),

      clearSession: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          tenant: null,
          staff: null,
          member: null,
          role: null,
          permissions: new Set(),
          account: null,
          patient: null,
          previewRoleId: null,
        }),

      isAuthenticated: () => Boolean(get().accessToken),

      isPatient: () => Boolean(get().account || get().patient),

      // All of the member's role names — use this wherever a multi-role
      // aware display is needed (e.g. a list of badges in a profile page).
      getRoleNames: (): string[] => {
        const state = get();
        if (state.account || state.patient) return ["Patient"];
        if (state.member?.type === "OWNER") return ["Owner"];
        return extractRoleNames(state.role);
      },

      // For a single compact display (e.g. the header badge). Shows the
      // first role plus a "+N" indicator when the member holds several.
      getDisplayRoleLabel: (): string => {
        const names = get().getRoleNames();
        if (names.length === 0) return "Member";
        if (names.length === 1) return names[0];
        return `${names[0]} +${names.length - 1}`;
      },

      isOwner: (): boolean => get().member?.type === "OWNER",

      isOwnerOrAdmin: (): boolean => {
        const state = get();
        if (state.member?.type === "OWNER") return true;
        const roleNames = extractRoleNames(state.role).map((r) =>
          r.toUpperCase(),
        );
        return roleNames.includes("ADMIN") || roleNames.includes("OWNER");
      },

      hasPermission: (permissionCode: string): boolean => {
        const state = get();
        if (state.member?.type === "OWNER") return true;
        return state.permissions.has(permissionCode);
      },

      hasAnyPermission: (permissionCodes: string[]): boolean => {
        const state = get();
        if (permissionCodes.length === 0) return true;
        if (state.member?.type === "OWNER") return true;
        return permissionCodes.some((code) => state.permissions.has(code));
      },

      isTrialExpired: (): boolean => {
        const state = get();
        // Patients never have a trial subscription blocker
        if (state.account || state.patient) return false;
        return checkTrialExpired(state.tenant?.currentSubscription);
      },
    }),
    {
      name: "vitalcore-auth",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        tenant: state.tenant,
        staff: state.staff,
        member: state.member,
        role: state.role,
        permissions: Array.from(state.permissions),
        account: state.account,
        patient: state.patient,
      }),
      merge: (persistedState: any, currentState) => ({
        ...currentState,
        ...persistedState,
        permissions: new Set(persistedState?.permissions || []),
      }),
    },
  ),
);
