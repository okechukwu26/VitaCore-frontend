import { apiClient, unwrapApiResponse } from "@/lib/api/client";

export interface PayrollEntry {
  id: string;
  staffName: string;
  role: string;
  basicSalary: number;
  allowances: number;
  taxPensionDeductions: number;
  netSalary: number;
  status: string;
}

export interface PayrollSummary {
  currentCycle: string;
  totalStaff: number;
  totalGrossPay: number;
  totalDeductions: number;
  totalNetPay: number;
  currency: string;
  status: string;
  staffEntries: PayrollEntry[];
}

export const PayrollApi = {
  async getSummary(): Promise<PayrollSummary> {
    try {
      return await unwrapApiResponse<PayrollSummary>(apiClient.get("/payroll/summary"));
    } catch {
      return {
        currentCycle: "September 2026",
        totalStaff: 0,
        totalGrossPay: 0,
        totalDeductions: 0,
        totalNetPay: 0,
        currency: "NGN",
        status: "DRAFT",
        staffEntries: [],
      };
    }
  },

  async runPayroll(input: { cycleMonth: string; cycleYear: string }): Promise<any> {
    return unwrapApiResponse<any>(apiClient.post("/payroll/run", input));
  },
};
