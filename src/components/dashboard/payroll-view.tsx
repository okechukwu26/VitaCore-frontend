"use client";

import { useState } from "react";
import {
  Wallet,
  Play,
  Search,
  DollarSign,
  TrendingDown,
  TrendingUp,
  FileSpreadsheet,
  Printer,
  FileText,
  Building2,
  Calendar,
  Pencil,
  UserMinus,
  UserPlus,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableRowsSkeleton } from "@/components/ui/loading-skeletons";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePayrollSummaryQuery } from "@/hooks/query/operations";
import {
  useRunPayrollMutation,
  useSetCompensationMutation,
  useSetPayrollEligibilityMutation,
} from "@/hooks/mutation/operations";
import type { PayrollEntry } from "@/lib/api/payroll";
import { useAuthStore } from "@/stores/auth-store";
import { useTenantSettingsQuery } from "@/hooks/query/operations";
import { TenantLogo } from "@/components/shared/tenant-logo";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatCurrency(
  amount: number | undefined | null,
  currency: string = "NGN",
): string {
  const num = typeof amount === "number" && !isNaN(amount) ? amount : 0;
  const symbol =
    currency === "USD"
      ? "$"
      : currency === "EUR"
        ? "€"
        : currency === "GBP"
          ? "£"
          : "₦";
  return `${symbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatAmountInput(value: string): string {
  const cleaned = value.replace(/[^0-9.]/g, "");
  if (!cleaned) return "";
  const [intPart = "", ...decParts] = cleaned.split(".");
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (decParts.length > 0) {
    return `${formattedInt}.${decParts.join("").slice(0, 2)}`;
  }
  return formattedInt;
}

function parseAmountInput(value: string): number {
  const num = Number(value.replace(/,/g, ""));
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export function PayrollView() {
  const { data: tenantSettings } = useTenantSettingsQuery();
  const now = new Date();
  const [cycleMonth, setCycleMonth] = useState(
    MONTHS[now.getUTCMonth()] ?? "December",
  );
  const [cycleYear, setCycleYear] = useState(String(now.getUTCFullYear()));
  const [searchQuery, setSearchQuery] = useState("");

  const [isRunModalOpen, setIsRunModalOpen] = useState(false);
  const [isPayslipModalOpen, setIsPayslipModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<PayrollEntry | null>(null);

  const [salaryTarget, setSalaryTarget] = useState<PayrollEntry | null>(null);
  const [basicSalaryInput, setBasicSalaryInput] = useState("0");
  const [allowancesInput, setAllowancesInput] = useState("0");
  const [deductionRateInput, setDeductionRateInput] = useState("12");

  const [excludeTarget, setExcludeTarget] = useState<PayrollEntry | null>(null);
  const [excludeReason, setExcludeReason] = useState("");

  const canManagePayroll = useAuthStore(
    (s) => s.isOwner() || s.hasPermission("payroll:manage"),
  );
  const canProcessPayroll = useAuthStore(
    (s) => s.isOwner() || s.hasPermission("payroll:process"),
  );

  const { data: payroll, isLoading } = usePayrollSummaryQuery(
    cycleMonth,
    cycleYear,
  );
  const runMutation = useRunPayrollMutation();
  const setCompMutation = useSetCompensationMutation();
  const eligibilityMutation = useSetPayrollEligibilityMutation();

  const entries = payroll?.staffEntries || [];
  const excludedStaff = payroll?.excludedStaff || [];
  const isLocked = Boolean(payroll?.isLocked || payroll?.status === "PAID");

  const filteredEntries = entries.filter((e) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      e.staffName.toLowerCase().includes(q) ||
      e.role.toLowerCase().includes(q)
    );
  });

  function openSalaryModal(entry: PayrollEntry) {
    setSalaryTarget(entry);
    setBasicSalaryInput(formatAmountInput(String(entry.basicSalary ?? 0)));
    setAllowancesInput(formatAmountInput(String(entry.allowances ?? 0)));
    setDeductionRateInput(String(entry.deductionRatePercent ?? 12));
  }

  function handleSaveSalary(e: React.FormEvent) {
    e.preventDefault();
    if (!salaryTarget) return;
    setCompMutation.mutate(
      {
        staffProfileId: salaryTarget.staffProfileId,
        basicSalary: parseAmountInput(basicSalaryInput),
        allowances: parseAmountInput(allowancesInput),
        deductionRatePercent: Number(deductionRateInput) || 0,
      },
      {
        onSuccess: () => setSalaryTarget(null),
      },
    );
  }

  function handleExcludeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!excludeTarget) return;
    eligibilityMutation.mutate(
      {
        staffProfileId: excludeTarget.staffProfileId,
        isPayrollEligible: false,
        excludedReason: excludeReason.trim() || "Removed from payroll",
      },
      {
        onSuccess: () => {
          setExcludeTarget(null);
          setExcludeReason("");
        },
      },
    );
  }

  function handleRunPayroll(e: React.FormEvent) {
    e.preventDefault();
    if (isLocked) {
      toast.error(
        `Payroll cycle for ${cycleMonth} ${cycleYear} has already been processed.`,
      );
      return;
    }
    runMutation.mutate(
      { cycleMonth, cycleYear },
      {
        onSuccess: () => setIsRunModalOpen(false),
      },
    );
  }

  const curr = payroll?.currency || "NGN";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Wallet className="h-6 w-6 text-primary" />
            Staff Payroll Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure staff salaries, manage payroll eligibility, and execute
            locked monthly pay cycles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={cycleMonth} onValueChange={setCycleMonth}>
            <SelectTrigger className="w-36 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            value={cycleYear}
            onChange={(e) => setCycleYear(e.target.value.slice(0, 4))}
            className="w-20 h-9"
            aria-label="Payroll cycle year"
          />

          {canProcessPayroll && (
            <Button
              onClick={() => setIsRunModalOpen(true)}
              disabled={isLocked || entries.length === 0}
              className="gap-2 shrink-0"
            >
              {isLocked ? (
                <>
                  <Lock className="h-4 w-4" />
                  Cycle Paid (Locked)
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Run Payroll Cycle
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Selected Cycle</span>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-xl font-bold">
              {payroll?.currentCycle ?? `${cycleMonth} ${cycleYear}`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge
                className={
                  isLocked
                    ? "bg-success-subtle text-success border-success"
                    : "bg-info-subtle text-info border-info"
                }
              >
                {payroll?.status ?? "DRAFT"}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {payroll?.totalStaff ?? 0} Eligible Staff
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Total Gross Pay</span>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">
              {formatCurrency(payroll?.totalGrossPay, curr)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Basic salaries + duty allowances
            </div>
          </CardContent>
        </Card>

        <Card className="border-warning bg-warning-subtle shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-warning">
              <span>Tax & Pension Deductions</span>
              <TrendingDown className="h-4 w-4 text-warning" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-warning">
              {formatCurrency(payroll?.totalDeductions, curr)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-warning/80">
              PAYE tax + statutory pensions
            </div>
          </CardContent>
        </Card>

        <Card className="border-success bg-success-subtle shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-success">
              <span>Net Disbursement</span>
              <DollarSign className="h-4 w-4 text-success" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-success">
              {formatCurrency(payroll?.totalNetPay, curr)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-success/80">
              Net amount for staff accounts
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staff Payroll Entries Table */}
      <Card className="border-border shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search staff name or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="text-xs text-muted-foreground">
              Billing Currency:{" "}
              <span className="font-semibold text-foreground">{curr}</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 border-y border-border text-xs uppercase text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">Employee Name</th>
                  <th className="px-4 py-3">Role / Designation</th>
                  <th className="px-4 py-3 text-right">Basic Salary</th>
                  <th className="px-4 py-3 text-right">Allowances</th>
                  <th className="px-4 py-3 text-right">Deductions</th>
                  <th className="px-4 py-3 text-right font-bold text-foreground">
                    Net Take-Home
                  </th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <TableRowsSkeleton rows={5} columns={8} />
                ) : filteredEntries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      No eligible payroll records found for this cycle.
                    </td>
                  </tr>
                ) : (
                  filteredEntries.map((entry) => (
                    <tr
                      key={entry.id}
                      className="hover:bg-muted transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {entry.staffName}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {entry.role}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {formatCurrency(entry.basicSalary, curr)}
                      </td>
                      <td className="px-4 py-3 text-right text-success font-medium">
                        +{formatCurrency(entry.allowances, curr)}
                      </td>
                      <td className="px-4 py-3 text-right text-warning font-medium">
                        -{formatCurrency(entry.taxPensionDeductions, curr)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        {formatCurrency(entry.netSalary, curr)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge
                          className={
                            entry.status === "PAID"
                              ? "bg-success-subtle text-success border-success"
                              : "bg-info-subtle text-info border-info"
                          }
                        >
                          {entry.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {canManagePayroll && !isLocked && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs gap-1"
                                onClick={() => openSalaryModal(entry)}
                              >
                                <Pencil className="h-3 w-3" />
                                Set Salary
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs gap-1 text-destructive hover:bg-destructive-subtle"
                                onClick={() => {
                                  setExcludeTarget(entry);
                                  setExcludeReason("");
                                }}
                              >
                                <UserMinus className="h-3 w-3" />
                                Remove
                              </Button>
                            </>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs gap-1 border-primary text-primary hover:bg-accent"
                            onClick={() => {
                              setSelectedEntry(entry);
                              setIsPayslipModalOpen(true);
                            }}
                          >
                            <FileText className="h-3 w-3" />
                            Payslip
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Excluded / Terminated Staff */}
      {excludedStaff.length > 0 && !isLocked && (
        <Card className="border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Excluded / Inactive Staff ({excludedStaff.length})
            </CardTitle>
            <CardDescription>
              Terminated, suspended, or manually removed staff are excluded from
              payroll disbursement.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {excludedStaff.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-foreground">
                    {s.staffName}
                  </span>{" "}
                  <span className="text-muted-foreground">({s.role})</span>
                  {s.excludedReason && (
                    <Badge variant="outline" className="ml-2">
                      {s.excludedReason}
                    </Badge>
                  )}
                </div>
                {canManagePayroll && s.employmentActive && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1"
                    disabled={eligibilityMutation.isPending}
                    onClick={() =>
                      eligibilityMutation.mutate({
                        staffProfileId: s.staffProfileId,
                        isPayrollEligible: true,
                      })
                    }
                  >
                    <UserPlus className="h-3 w-3" />
                    Restore to payroll
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Set Salary Modal */}
      <Dialog
        open={Boolean(salaryTarget)}
        onOpenChange={(open) => {
          if (!open) setSalaryTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Set Staff Compensation</DialogTitle>
            <DialogDescription>
              Configure monthly salary for {salaryTarget?.staffName}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveSalary} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="basicSalary">Basic Salary ({curr})</Label>
              <Input
                id="basicSalary"
                type="text"
                inputMode="decimal"
                placeholder="2,000,000"
                value={basicSalaryInput}
                onChange={(e) =>
                  setBasicSalaryInput(formatAmountInput(e.target.value))
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="allowances">Allowances ({curr})</Label>
              <Input
                id="allowances"
                type="text"
                inputMode="decimal"
                placeholder="250,000"
                value={allowancesInput}
                onChange={(e) =>
                  setAllowancesInput(formatAmountInput(e.target.value))
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="deductionRate">
                Tax & Pension Deduction Rate (%)
              </Label>
              <Input
                id="deductionRate"
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={deductionRateInput}
                onChange={(e) => setDeductionRateInput(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSalaryTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={setCompMutation.isPending}>
                {setCompMutation.isPending ? "Saving..." : "Save Salary"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Remove from Payroll Modal */}
      <Dialog
        open={Boolean(excludeTarget)}
        onOpenChange={(open) => {
          if (!open) setExcludeTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Remove Staff from Payroll</DialogTitle>
            <DialogDescription>
              Exclude {excludeTarget?.staffName} from payroll runs (e.g.
              terminated, resigned, or on unpaid leave).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleExcludeSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="excludeReason">Reason</Label>
              <Input
                id="excludeReason"
                value={excludeReason}
                onChange={(e) => setExcludeReason(e.target.value)}
                placeholder="e.g. Employment terminated"
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setExcludeTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                loading={eligibilityMutation.isPending}
              >
                {eligibilityMutation.isPending
                  ? "Removing..."
                  : "Remove from Payroll"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Run Payroll Modal */}
      <Dialog open={isRunModalOpen} onOpenChange={setIsRunModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Execute Payroll Cycle</DialogTitle>
            <DialogDescription>
              Lock and process payroll for {cycleMonth} {cycleYear}. Once run,
              this cycle cannot be executed again.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRunPayroll} className="space-y-4">
            <div className="bg-muted p-3 rounded-md text-xs text-muted-foreground space-y-1">
              <div className="font-semibold text-foreground">
                Disbursement Summary
              </div>
              <p>
                Executing {cycleMonth} {cycleYear} will process{" "}
                {payroll?.totalStaff ?? 0} eligible staff members for a net total
                of {formatCurrency(payroll?.totalNetPay, curr)}.
              </p>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsRunModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={runMutation.isPending}
                disabled={isLocked}
                className="gap-2"
              >
                {!runMutation.isPending && <Play className="h-4 w-4" />}
                {runMutation.isPending
                  ? "Executing Cycle..."
                  : "Process & Lock Cycle"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Staff Payslip Breakdown Modal */}
      <Dialog open={isPayslipModalOpen} onOpenChange={setIsPayslipModalOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              Staff Salary Payslip
            </DialogTitle>
            <DialogDescription>
              Official remuneration breakdown for the selected pay cycle.
            </DialogDescription>
          </DialogHeader>

          {selectedEntry && (
            <div className="border border-border rounded-lg p-5 bg-card text-card-foreground space-y-5 print:border-none print:p-0">
              <div className="flex justify-between items-start border-b pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <TenantLogo src={tenantSettings?.logoUrl} alt={tenantSettings?.facilityName ?? "Facility logo"} width={140} height={40} className="h-10 w-auto max-w-36" />
                    <span className="font-bold text-base text-foreground">
                      {tenantSettings?.facilityName || "VitalCore Medical Centre"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Staff Compensation Directorate
                  </p>
                </div>
                <div className="text-right">
                  <Badge className="bg-success-subtle text-success border-success text-xs">
                    {selectedEntry.status}
                  </Badge>
                  <div className="text-xs text-muted-foreground mt-1">
                    Cycle:{" "}
                    {payroll?.currentCycle || `${cycleMonth} ${cycleYear}`}
                  </div>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md text-xs space-y-1">
                <div>
                  <span className="text-muted-foreground">Employee Name: </span>
                  <span className="font-semibold text-foreground">
                    {selectedEntry.staffName}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    Designation / Role:{" "}
                  </span>
                  <span className="font-medium text-foreground">
                    {selectedEntry.role}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Earnings Breakdown
                </h4>
                <div className="text-xs space-y-1.5 border rounded-md p-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Basic Salary</span>
                    <span className="font-medium text-foreground">
                      {formatCurrency(selectedEntry.basicSalary, curr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-success">
                    <span>Allowances</span>
                    <span className="font-medium">
                      +{formatCurrency(selectedEntry.allowances, curr)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold pt-1.5 border-t text-foreground">
                    <span>Total Gross Earnings</span>
                    <span>
                      {formatCurrency(
                        selectedEntry.basicSalary + selectedEntry.allowances,
                        curr,
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Statutory Deductions
                </h4>
                <div className="text-xs space-y-1.5 border rounded-md p-3">
                  <div className="flex justify-between text-warning">
                    <span>PAYE & Pension Deductions</span>
                    <span>
                      -{formatCurrency(selectedEntry.taxPensionDeductions, curr)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-accent border border-primary rounded-md p-3.5 flex justify-between items-center text-sm font-bold">
                <span className="text-foreground">Net Salary Take-Home:</span>
                <span className="text-lg text-primary">
                  {formatCurrency(selectedEntry.netSalary, curr)}
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPayslipModalOpen(false)}
            >
              Close
            </Button>
            <Button type="button" onClick={() => window.print()} className="gap-2">
              <Printer className="h-4 w-4" />
              Print Payslip
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
