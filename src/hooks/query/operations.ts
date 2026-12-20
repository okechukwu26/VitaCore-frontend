"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { TransfersApi, type PatientTransfer } from "@/lib/api/transfers";
import {
  NursingApi,
  type NursingCarePlan,
  type MedicationAdministrationRecord,
} from "@/lib/api/nursing";
import { TheatreApi, type SurgerySchedule } from "@/lib/api/theatre";
import {
  BloodBankApi,
  type BloodGroupStock,
  type BloodUnit,
  type CrossmatchRequest,
} from "@/lib/api/blood-bank";
import { ProcurementApi, type PurchaseOrder } from "@/lib/api/procurement";
import { AssetsApi, type BiomedicalAsset } from "@/lib/api/assets";
import {
  InsuranceApi,
  type HmoProvider,
  type InsuranceClaim,
} from "@/lib/api/insurance";
import { PayrollApi, type PayrollSummary } from "@/lib/api/payroll";
import { StaffApi, type StaffProfile } from "@/lib/api/staff";
import { RotaApi, type StaffShift } from "@/lib/api/rota";
import {
  AttendanceApi,
  type AttendanceRecord,
  type LeaveRequest,
} from "@/lib/api/attendance";
import { AuditLogApi, type AuditLogItem } from "@/lib/api/audit";
import { SettingsApi, type TenantSettings } from "@/lib/api/settings";
import { PortalApi, type PatientPortalUser } from "@/lib/api/portal";
import { InventoryApi, type InventoryItem } from "@/lib/api/inventory";
import { PaginatedDataRes } from "@/interface/http";
import { useState } from "react";
import { PatientPortalAccount } from "@/interface/patient";
export interface PortalUserQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
}
export interface staffQuery {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  locationId: string;
  departmentId: string;
}
const portalUserQueryKeys = {
  all: ["portal-users"] as const,
  paginated: (query: PortalUserQuery) =>
    ["portal-users", "paginated", query] as const,
  staffPagination: (query: staffQuery) =>
    ["staff", "paginated", query] as const,
};
type PortalUserQueryOptions = Omit<
  UseQueryOptions<PaginatedDataRes<PatientPortalAccount>, Error>,
  "queryKey" | "queryFn"
>;

// Transfers
export function useTransfersQuery(
  options?: Omit<
    UseQueryOptions<PatientTransfer[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["transfers"],
    queryFn: () => TransfersApi.getTransfers(),
    staleTime: 30 * 1000,
    ...options,
  });
}

// Nursing
export function useCarePlansQuery(
  params?: { search?: string },
  options?: Omit<
    UseQueryOptions<NursingCarePlan[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["nursing", "care-plans", params],
    queryFn: () => NursingApi.getCarePlans(params),
    staleTime: 30 * 1000,
    ...options,
  });
}
export function useMarQuery(
  params?: { search?: string },
  options?: Omit<
    UseQueryOptions<MedicationAdministrationRecord[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["nursing", "mar", params],
    queryFn: () => NursingApi.getMar(params),
    staleTime: 20 * 1000,
    ...options,
  });
}

// Theatre
export function useTheatreSchedulesQuery(
  params?: { search?: string; status?: string },
  options?: Omit<
    UseQueryOptions<SurgerySchedule[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["theatre", "schedules", params],
    queryFn: () => TheatreApi.getSchedules(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

// Blood Bank
export function useBloodInventoryQuery(
  options?: Omit<
    UseQueryOptions<BloodGroupStock[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["blood-bank", "inventory"],
    queryFn: BloodBankApi.getInventory,
    staleTime: 30 * 1000,
    ...options,
  });
}
export function useBloodUnitsQuery(
  params?: { search?: string; status?: string; bloodGroup?: string },
  options?: Omit<UseQueryOptions<BloodUnit[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: ["blood-bank", "units", params],
    queryFn: () => BloodBankApi.getUnits(params),
    staleTime: 30 * 1000,
    ...options,
  });
}
export function useCrossmatchRequestsQuery(
  params?: { search?: string; status?: string },
  options?: Omit<
    UseQueryOptions<CrossmatchRequest[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["blood-bank", "crossmatch", params],
    queryFn: () => BloodBankApi.getCrossmatchRequests(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

// Procurement
export function usePurchaseOrdersQuery(
  params?: { search?: string; status?: string; locationId?: string },
  options?: Omit<
    UseQueryOptions<PurchaseOrder[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["procurement", "orders", params],
    queryFn: () => ProcurementApi.getPurchaseOrders(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

// Assets
export function useAssetsQuery(
  params?: { search?: string; status?: string },
  options?: Omit<
    UseQueryOptions<BiomedicalAsset[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["assets", params],
    queryFn: () => AssetsApi.getAssets(params),
    staleTime: 60 * 1000,
    ...options,
  });
}

// Insurance HMO
export function useHmoProvidersQuery(
  params?: { search?: string },
  options?: Omit<UseQueryOptions<HmoProvider[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: ["insurance", "providers", params],
    queryFn: () => InsuranceApi.getProviders(params),
    staleTime: 60 * 1000,
    ...options,
  });
}
export function useHmoClaimsQuery(
  params?: { search?: string; status?: string },
  options?: Omit<
    UseQueryOptions<InsuranceClaim[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["insurance", "claims", params],
    queryFn: () => InsuranceApi.getClaims(params),
    staleTime: 30 * 1000,
    ...options,
  });
}

// Payroll
export function usePayrollSummaryQuery(
  cycleMonth?: string,
  cycleYear?: string,
  options?: Omit<
    UseQueryOptions<PayrollSummary, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["payroll", "summary", cycleMonth ?? "", cycleYear ?? ""],
    queryFn: () => PayrollApi.getSummary(cycleMonth, cycleYear),
    staleTime: 60 * 1000,
    ...options,
  });
}

// Staff
export function useMyStaffProfileQuery(
  options?: Omit<UseQueryOptions<StaffProfile, Error>, "queryKey" | "queryFn">,
) {
  return useQuery<StaffProfile, Error>({
    queryKey: ["staff-profile", "me"],
    queryFn: () => StaffApi.getMyProfile(),
    ...options,
  });
}

export function useStaffProfilesQuery(
  options?: Omit<
    UseQueryOptions<PaginatedDataRes<StaffProfile>, Error>,
    "queryKey" | "queryFn"
  >,
) {
  const [query, setQuery] = useState<staffQuery>({
    page: 1,
    limit: 10,
    search: "",
    locationId: "",
    departmentId: "",
  });
  const queryResult = useQuery<PaginatedDataRes<StaffProfile>, Error>({
    ...options,

    queryKey: portalUserQueryKeys.staffPagination(query),

    queryFn: () => StaffApi.getStaffProfiles(query),
  });
  return {
    ...queryResult,

    query,

    setQuery,

    updateQuery: (updates: Partial<staffQuery>) => {
      setQuery((previous) => ({
        ...previous,
        ...updates,
      }));
    },

    resetQuery: () => {
      setQuery({
        page: 1,
        limit: 10,
        locationId: "",
        search: "",
        departmentId: "",
      });
    },
  };

  // return useQuery({
  //   queryKey: ["staff-profiles"],
  //   queryFn: StaffApi.getStaffProfiles,
  //   staleTime: 60 * 1000,
  //   ...options,
  // });
}

// Attendance
export function useTodayAttendanceQuery(
  options?: Omit<
    UseQueryOptions<AttendanceRecord[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["attendance", "today"],
    queryFn: AttendanceApi.getTodayAttendance,
    staleTime: 20 * 1000,
    ...options,
  });
}
export function useLeaveRequestsQuery(
  options?: Omit<
    UseQueryOptions<LeaveRequest[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["attendance", "leave"],
    queryFn: AttendanceApi.getLeaveRequests,
    staleTime: 30 * 1000,
    ...options,
  });
}

// Audit Logs
export function useAuditLogsQuery(
  params?: { action?: string; entityType?: string; limit?: number },
  options?: Omit<
    UseQueryOptions<AuditLogItem[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["audit-logs", params],
    queryFn: () => AuditLogApi.getAuditLogs(params),
    staleTime: 20 * 1000,
    ...options,
  });
}

// Settings
export function useTenantSettingsQuery(
  options?: Omit<
    UseQueryOptions<TenantSettings, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["tenant-settings"],
    queryFn: SettingsApi.getSettings,
    staleTime: 120 * 1000,
    ...options,
  });
}
export function useGetPaginatedPortalUsers(options?: PortalUserQueryOptions) {
  const [query, setQuery] = useState<PortalUserQuery>({
    page: 1,
    limit: 10,
    search: "",
    status: "",
  });

  const queryResult = useQuery<PaginatedDataRes<PatientPortalAccount>, Error>({
    ...options,

    queryKey: portalUserQueryKeys.paginated(query),

    queryFn: () => PortalApi.getPaginatedPortalUsers(query),

    staleTime: 30 * 1000,
  });

  return {
    ...queryResult,

    query,

    setQuery,

    updateQuery: (updates: Partial<PortalUserQuery>) => {
      setQuery((previous) => ({
        ...previous,
        ...updates,
      }));
    },

    resetQuery: () => {
      setQuery({
        page: 1,
        limit: 10,
      });
    },
  };
}

// Portal
export function usePortalUsersQuery(
  options?: Omit<
    UseQueryOptions<PatientPortalUser[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["portal-users"],
    queryFn: PortalApi.getPortalUsers,
    staleTime: 30 * 1000,
    ...options,
  });
}

// Inventory
export function useInventoryQuery(
  params?: { category?: string; status?: string; search?: string; page?: number; limit?: number; locationId?: string },
  options?: Omit<
    UseQueryOptions<InventoryItem[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["inventory", params],
    queryFn: () => InventoryApi.getInventoryItems(params),
    staleTime: 30 * 1000,
    ...options,
  });
}
