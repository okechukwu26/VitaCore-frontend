import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface PayrollEntry {
  id: string;
  staffProfileId: string;
  staffName: string;
  role: string;
  basicSalary: number;
  allowances: number;
  deductionRatePercent: number;
  taxPensionDeductions: number;
  netSalary: number;
  status: string;
  isPayrollEligible: boolean;
  excludedReason: string | null;
  employmentActive: boolean;
}

export interface PayrollSummary {
  currentCycle: string;
  cycleMonth: string;
  cycleYear: string;
  isLocked: boolean;
  runAt: string | null;
  totalStaff: number;
  totalGrossPay: number;
  totalDeductions: number;
  totalNetPay: number;
  currency: string;
  status: string;
  staffEntries: PayrollEntry[];
  excludedStaff: PayrollEntry[];
}

export const PayrollApi = {
  async getSummary(cycleMonth?: string, cycleYear?: string): Promise<PayrollSummary> {
    const params = new URLSearchParams();
    if (cycleMonth) params.set("cycleMonth", cycleMonth);
    if (cycleYear) params.set("cycleYear", cycleYear);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return unwrapApiResponse<PayrollSummary>(
      apiClient.get(`/payroll/summary${qs}`),
    );
  },

  async setCompensation(
    staffProfileId: string,
    input: {
      basicSalary: number;
      allowances: number;
      deductionRatePercent: number;
    },
  ) {
    return unwrapApiResponse(
      apiClient.put(`/payroll/compensation/${staffProfileId}`, input),
    );
  },

  async setEligibility(
    staffProfileId: string,
    input: { isPayrollEligible: boolean; excludedReason?: string | null },
  ) {
    return unwrapApiResponse(
      apiClient.patch(
        `/payroll/compensation/${staffProfileId}/eligibility`,
        input,
      ),
    );
  },

  async runPayroll(input: {
    cycleMonth: string;
    cycleYear: string;
  }): Promise<PayrollSummary> {
    return unwrapApiResponse<PayrollSummary>(
      apiClient.post("/payroll/run", input),
    );
  },
};
