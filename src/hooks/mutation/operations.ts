"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  PatientTransferStatus,
  TransfersApi,
  type PatientTransfer,
} from "@/lib/api/transfers";
import { NursingApi, type NursingCarePlan } from "@/lib/api/nursing";
import { TheatreApi, type SurgerySchedule } from "@/lib/api/theatre";
import {
  BloodBankApi,
  type BloodUnit,
  type CrossmatchRequest,
} from "@/lib/api/blood-bank";
import { ProcurementApi, type PurchaseOrder } from "@/lib/api/procurement";
import { AssetsApi, type BiomedicalAsset } from "@/lib/api/assets";
import { InsuranceApi, type InsuranceClaim } from "@/lib/api/insurance";
import { PayrollApi } from "@/lib/api/payroll";
import { StaffApi, type StaffProfile } from "@/lib/api/staff";
import { RotaApi, type StaffShift } from "@/lib/api/rota";
import { AttendanceApi, type LeaveRequest } from "@/lib/api/attendance";
import { SettingsApi, type TenantSettings } from "@/lib/api/settings";
import { PortalApi } from "@/lib/api/portal";
import {
  InventoryApi,
  type InventoryItem,
  type StockAdjustmentInput,
} from "@/lib/api/inventory";
import { getApiErrorMessage } from "@/lib/api/client";

// Transfers
export function useCreateTransferMutation(
  options?: UseMutationOptions<
    PatientTransfer,
    Error,
    Partial<PatientTransfer>
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: TransfersApi.createTransfer,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["transfers"] });
      toast.success("Inter-facility transfer initiated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(getApiErrorMessage(e, "Failed to initiate transfer"));
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

export function useUpdateTransferStatusMutation(
  id: string,
  options?: UseMutationOptions<any, Error, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: PatientTransferStatus) =>
      TransfersApi.updateStatus(id, status),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["transfers"] });
      toast.success("Transfer status updated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

// Nursing
export function useCreateCarePlanMutation(
  options?: UseMutationOptions<
    NursingCarePlan,
    Error,
    Partial<NursingCarePlan>
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: NursingApi.createCarePlan,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["nursing", "care-plans"] });
      toast.success("Nursing care plan created");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(getApiErrorMessage(e, "Failed to create care plan"));
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

export function useUpdateCarePlanMutation(
  options?: UseMutationOptions<
    NursingCarePlan,
    Error,
    { id: string; data: Partial<NursingCarePlan> }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => NursingApi.updateCarePlan(id, data),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["nursing", "care-plans"] });
      toast.success("Care plan evaluated and updated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(getApiErrorMessage(e, "Failed to update care plan"));
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

// Auth
export function useChangePasswordMutation(
  options?: UseMutationOptions<
    any,
    Error,
    { oldPassword: string; newPassword: string }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: PortalApi.changePassword,
    ...options,
    onSuccess: (data, v, c) => {
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(getApiErrorMessage(e, "Failed to change password"));
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

export function useAdministerMedicationMutation(
  options?: UseMutationOptions<any, Error, { marId: string; notes?: string }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: NursingApi.recordMedicationAdministration,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["nursing", "mar"] });
      toast.success("Medication administration recorded");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(getApiErrorMessage(e, "Failed to record medication administration"));
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

export function useScheduleMedicationMutation(
  options?: UseMutationOptions<any, Error, Partial<any>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: NursingApi.scheduleMedication,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["nursing", "mar"] });
      toast.success("Medication administration scheduled");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(getApiErrorMessage(e, "Failed to schedule medication"));
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

// Theatre
export function useBookSurgeryMutation(
  options?: UseMutationOptions<
    SurgerySchedule,
    Error,
    Partial<SurgerySchedule>
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: TheatreApi.bookSurgery,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["theatre", "schedules"] });
      toast.success("Surgery scheduled in theatre");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useUpdateSurgeryStatusMutation(
  defaultId?: string,
  options?: UseMutationOptions<
    any,
    Error,
    { id?: string; status: string; postOpNotes?: string }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input) => {
      const targetId = input.id || defaultId || "";
      return TheatreApi.updateSurgeryStatus(targetId, {
        status: input.status,
        postOpNotes: input.postOpNotes,
      });
    },
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["theatre", "schedules"] });
      toast.success("Surgery status updated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

// Blood Bank
export function useLogBloodUnitMutation(
  options?: UseMutationOptions<BloodUnit, Error, Partial<BloodUnit>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: BloodBankApi.logBloodUnit,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["blood-bank"] });
      toast.success(`Blood unit ${data.unitNumber} logged`);
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useRequestCrossmatchMutation(
  options?: UseMutationOptions<
    CrossmatchRequest,
    Error,
    Partial<CrossmatchRequest>
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: BloodBankApi.requestCrossmatch,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["blood-bank"] });
      toast.success("Crossmatch & transfusion request recorded");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useUpdateCrossmatchStatusMutation(
  options?: UseMutationOptions<
    CrossmatchRequest,
    Error,
    { id: string; status: string }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => BloodBankApi.updateCrossmatchStatus(id, status),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["blood-bank"] });
      toast.success(`Crossmatch request updated: ${data.status}`);
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

// Procurement
export function useCreatePurchaseOrderMutation(
  options?: UseMutationOptions<PurchaseOrder, Error, Partial<PurchaseOrder>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ProcurementApi.createPurchaseOrder,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["procurement", "orders"] });
      toast.success("Purchase order created");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useUpdatePOStatusMutation(
  defaultId?: string,
  options?: UseMutationOptions<
    any,
    Error,
    { id?: string; status: string } | string
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id?: string; status: string } | string) => {
      const targetId =
        typeof input === "object" ? input.id || defaultId || "" : defaultId || "";
      const targetStatus = typeof input === "object" ? input.status : input;
      return ProcurementApi.updateOrderStatus(targetId, targetStatus);
    },
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["procurement", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      toast.success("Purchase order status updated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

// Assets
export function useRegisterAssetMutation(
  options?: UseMutationOptions<
    BiomedicalAsset,
    Error,
    Partial<BiomedicalAsset>
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: AssetsApi.registerAsset,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(`Asset "${data.name}" registered`);
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useLogMaintenanceMutation(
  defaultId?: string,
  options?: UseMutationOptions<
    any,
    Error,
    {
      assetId?: string;
      serviceType: string;
      technician: string;
      notes?: string;
      nextServiceDue?: string;
      cost?: number;
    }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input) => {
      const targetId = input.assetId || defaultId || "";
      return AssetsApi.logMaintenance(targetId, input);
    },
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success("Maintenance service recorded");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useUpdateAssetStatusMutation(
  options?: UseMutationOptions<BiomedicalAsset, Error, { id: string; status: string }>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => AssetsApi.updateAssetStatus(id, status),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(`Asset status changed to ${v.status}`);
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

// Insurance

export function useSubmitClaimMutation(
  options?: UseMutationOptions<InsuranceClaim, Error, Partial<InsuranceClaim>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: InsuranceApi.submitClaim,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["insurance", "claims"] });
      toast.success("Insurance claim submitted");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useUpdateClaimStatusMutation(
  id: string,
  options?: UseMutationOptions<
    any,
    Error,
    { status: string; amountApproved?: number }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input) => InsuranceApi.updateClaimStatus(id, input),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["insurance", "claims"] });
      toast.success("Claim status updated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

// Payroll
export function useRunPayrollMutation(
  options?: UseMutationOptions<
    any,
    Error,
    { cycleMonth: string; cycleYear: string }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: PayrollApi.runPayroll,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["payroll", "summary"] });
      toast.success("Payroll cycle executed successfully");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to execute payroll cycle");
    },
  });
}

export function useSetCompensationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      staffProfileId: string;
      basicSalary: number;
      allowances: number;
      deductionRatePercent: number;
    }) =>
      PayrollApi.setCompensation(input.staffProfileId, {
        basicSalary: input.basicSalary,
        allowances: input.allowances,
        deductionRatePercent: input.deductionRatePercent,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payroll", "summary"] });
      toast.success("Staff salary updated");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update salary");
    },
  });
}

export function useSetPayrollEligibilityMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      staffProfileId: string;
      isPayrollEligible: boolean;
      excludedReason?: string | null;
    }) =>
      PayrollApi.setEligibility(input.staffProfileId, {
        isPayrollEligible: input.isPayrollEligible,
        excludedReason: input.excludedReason,
      }),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["payroll", "summary"] });
      toast.success(
        vars.isPayrollEligible
          ? "Staff restored to payroll"
          : "Staff removed from payroll",
      );
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update payroll eligibility");
    },
  });
}

// Staff
export function useCreateStaffProfileMutation(
  options?: UseMutationOptions<StaffProfile, Error, Partial<StaffProfile>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: StaffApi.createStaffProfile,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["staff-profiles"] });
      toast.success("Staff profile created");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useUpdateStaffProfileMutation(
  id: string,
  options?: UseMutationOptions<StaffProfile, Error, Partial<StaffProfile>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<StaffProfile>) =>
      StaffApi.updateStaffProfile(id, input),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["staff-profiles"] });
      toast.success("Staff profile updated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}


// Attendance
export function useClockInMutation(
  options?: UseMutationOptions<any, Error, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: AttendanceApi.clockIn,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["attendance", "today"] });
      toast.success("Clocked in successfully");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useClockOutMutation(
  options?: UseMutationOptions<any, Error, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: AttendanceApi.clockOut,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["attendance", "today"] });
      toast.success("Clocked out successfully");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useApplyLeaveMutation(
  options?: UseMutationOptions<LeaveRequest, Error, Partial<LeaveRequest>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: AttendanceApi.applyLeave,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["attendance", "leave"] });
      toast.success("Leave application submitted");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useUpdateLeaveStatusMutation(
  id: string,
  options?: UseMutationOptions<any, Error, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: string) => AttendanceApi.updateLeaveStatus(id, status),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["attendance", "leave"] });
      toast.success("Leave request status updated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

// Settings
export function useUpdateTenantSettingsMutation(
  options?: UseMutationOptions<TenantSettings, Error, Partial<TenantSettings>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: SettingsApi.updateSettings,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["tenant-settings"] });
      toast.success("Tenant settings updated successfully");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

// Portal
export function useInvitePortalUserMutation(
  options?: UseMutationOptions<
    any,
    Error,
    { patientId: string; email: string }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: PortalApi.invitePatient,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["portal-users"] });
      toast.success("Portal invitation sent to patient");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Something went wrong"));
    },
  });
}

export function useTogglePortalAccessMutation(
  id: string,
  options?: UseMutationOptions<any, Error, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: string) => PortalApi.toggleAccess(id, status),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["portal-users"] });
      toast.success("Portal access updated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(getApiErrorMessage(e, "Failed to update portal access"));
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

export function useUpdatePortalAccountStatusMutation(
  id: string,
  options?: UseMutationOptions<
    any,
    Error,
    {
      action?: "suspend" | "reactivate" | "unlock" | "disable";
      status?: string;
    }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      action?: "suspend" | "reactivate" | "unlock" | "disable";
      status?: string;
    }) => PortalApi.updateAccountStatus(id, payload),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["portal-users"] });
      toast.success("Portal account status updated");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(
        getApiErrorMessage(e, "Failed to update portal account status"),
      );
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

export function useDeletePortalAccountMutation(
  options?: UseMutationOptions<{ success: boolean }, Error, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => PortalApi.deletePortalUser(id),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["portal-users"] });
      toast.success("Portal account access removed");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(getApiErrorMessage(e, "Failed to remove portal account"));
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

export function useResendPortalInviteMutation(
  options?: UseMutationOptions<any, Error, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (accountId: string) => PortalApi.resendInvite(accountId),
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["portal-users"] });
      toast.success("Portal invitation resent to patient");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
    onError: (e, v, c) => {
      toast.error(getApiErrorMessage(e, "Failed to resend portal invitation"));
      if (options?.onError) (options.onError as any)(e, v, c);
    },
  });
}

// Inventory
export function useCreateInventoryItemMutation(
  options?: UseMutationOptions<InventoryItem, Error, Partial<InventoryItem>>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: InventoryApi.createInventoryItem,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      toast.success(`Inventory item "${data.name}" added`);
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}

export function useStockAdjustmentMutation(
  options?: UseMutationOptions<any, Error, StockAdjustmentInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: InventoryApi.recordStockAdjustment,
    ...options,
    onSuccess: (data, v, c) => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      toast.success("Stock adjustment recorded");
      if (options?.onSuccess) (options.onSuccess as any)(data, v, c);
    },
  });
}
