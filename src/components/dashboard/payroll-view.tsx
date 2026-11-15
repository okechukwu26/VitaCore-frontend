"use client";

import { useState } from "react";
import {
  Wallet,
  Play,
  Search,
  DollarSign,
  Users,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  FileSpreadsheet,
  Building,
  Printer,
  FileText,
  Building2,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useRunPayrollMutation } from "@/hooks/mutation/operations";
import type { PayrollEntry } from "@/lib/api/payroll";

function formatCurrency(amount: number | undefined | null, currency: string = "NGN"): string {
  const num = typeof amount === "number" && !isNaN(amount) ? amount : 0;
  const symbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : "₦";
  return `${symbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function PayrollView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isRunModalOpen, setIsRunModalOpen] = useState(false);
  const [isPayslipModalOpen, setIsPayslipModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<PayrollEntry | null>(null);
  const [cycleMonth, setCycleMonth] = useState("November");
  const [cycleYear, setCycleYear] = useState("2026");

  const { data: payroll, isLoading } = usePayrollSummaryQuery();
  const runMutation = useRunPayrollMutation();

  const entries = payroll?.staffEntries || [];
  const filteredEntries = entries.filter((e) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return e.staffName.toLowerCase().includes(q) || e.role.toLowerCase().includes(q);
  });

  function handleRunPayroll(e: React.FormEvent) {
    e.preventDefault();
    runMutation.mutate(
      { cycleMonth, cycleYear },
      {
        onSuccess: () => {
          setIsRunModalOpen(false);
          toast.success(`Payroll cycle for ${cycleMonth} ${cycleYear} processed successfully`);
        },
      }
    );
  }

  function handlePrintPayslip() {
    window.print();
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
            Compute staff salaries, statutory pension deductions, PAYE tax withholdings, and manage compensation disbursements.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsRunModalOpen(true)} className="gap-2 shrink-0">
            <Play className="h-4 w-4" />
            Run Payroll Cycle
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Active Cycle</span>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-xl font-bold">
              {payroll?.currentCycle ?? "November 2026"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge className="bg-success-subtle text-success dark:text-success border-success">
                {payroll?.status ?? "ACTIVE"}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {payroll?.totalStaff ?? 0} Staff on roster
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
            <div className="text-xs text-muted-foreground">Basic salaries + duty allowances</div>
          </CardContent>
        </Card>

        <Card className="border-warning bg-warning-subtle shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-warning dark:text-warning">
              <span>Tax & Pension Deductions</span>
              <TrendingDown className="h-4 w-4 text-warning" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-warning dark:text-warning">
              {formatCurrency(payroll?.totalDeductions, curr)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-warning/80">PAYE tax + statutory pensions</div>
          </CardContent>
        </Card>

        <Card className="border-success bg-success-subtle shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-success dark:text-success">
              <span>Net Disbursement</span>
              <DollarSign className="h-4 w-4 text-success" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-success dark:text-success">
              {formatCurrency(payroll?.totalNetPay, curr)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-success/80">Net amount for staff accounts</div>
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
              Billing Currency: <span className="font-semibold text-foreground">{curr}</span>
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
                  <th className="px-4 py-3 text-right font-bold text-foreground">Net Take-Home</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      Loading staff payroll schedule...
                    </td>
                  </tr>
                ) : filteredEntries.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      No payroll records found for this cycle. Active staff members will appear here when invited or registered.
                    </td>
                  </tr>
                ) : (
                  filteredEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {entry.staffName}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {entry.role}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {formatCurrency(entry.basicSalary, curr)}
                      </td>
                      <td className="px-4 py-3 text-right text-success dark:text-success font-medium">
                        +{formatCurrency(entry.allowances, curr)}
                      </td>
                      <td className="px-4 py-3 text-right text-warning dark:text-warning font-medium">
                        -{formatCurrency(entry.taxPensionDeductions, curr)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        {formatCurrency(entry.netSalary, curr)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge className="bg-success-subtle text-success dark:text-success border-success">
                          {entry.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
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
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Run Payroll Modal */}
      <Dialog open={isRunModalOpen} onOpenChange={setIsRunModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Execute Payroll Cycle</DialogTitle>
            <DialogDescription>
              Compute salary structures, statutory tax withholdings, and disburse staff compensation.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRunPayroll} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="month">Cycle Month</Label>
                <Select value={cycleMonth} onValueChange={setCycleMonth}>
                  <SelectTrigger id="month">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="January">January</SelectItem>
                    <SelectItem value="February">February</SelectItem>
                    <SelectItem value="March">March</SelectItem>
                    <SelectItem value="April">April</SelectItem>
                    <SelectItem value="May">May</SelectItem>
                    <SelectItem value="June">June</SelectItem>
                    <SelectItem value="July">July</SelectItem>
                    <SelectItem value="August">August</SelectItem>
                    <SelectItem value="September">September</SelectItem>
                    <SelectItem value="October">October</SelectItem>
                    <SelectItem value="November">November</SelectItem>
                    <SelectItem value="December">December</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="year">Year</Label>
                <Input
                  id="year"
                  value={cycleYear}
                  onChange={(e) => setCycleYear(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="bg-muted/40 p-3 rounded-md text-xs text-muted-foreground space-y-1">
              <div className="font-semibold text-foreground">Disbursement Summary</div>
              <p>
                Executing this cycle will compute PAYE taxes and pension deductions at statutory rates and generate bank transfer vouchers for all {payroll?.totalStaff ?? 0} active staff members.
              </p>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsRunModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={runMutation.isPending} className="gap-2">
                <Play className="h-4 w-4" />
                {runMutation.isPending ? "Executing Cycle..." : "Process & Disburse"}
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
              Official remuneration breakdown for the current pay cycle.
            </DialogDescription>
          </DialogHeader>

          {selectedEntry && (
            <div className="border border-border rounded-lg p-5 bg-card text-card-foreground space-y-5 print:border-none print:p-0">
              <div className="flex justify-between items-start border-b pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    <span className="font-bold text-base text-foreground">VitalCore Medical Centre</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Staff Compensation Directorate</p>
                </div>
                <div className="text-right">
                  <Badge className="bg-success-subtle text-success dark:text-success border-success text-xs">
                    {selectedEntry.status}
                  </Badge>
                  <div className="text-xs text-muted-foreground mt-1">
                    Cycle: {payroll?.currentCycle || `${cycleMonth} ${cycleYear}`}
                  </div>
                </div>
              </div>

              <div className="bg-muted/30 p-3 rounded-md text-xs space-y-1">
                <div>
                  <span className="text-muted-foreground">Employee Name: </span>
                  <span className="font-semibold text-foreground">{selectedEntry.staffName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Designation / Role: </span>
                  <span className="font-medium text-foreground">{selectedEntry.role}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Employee Reference: </span>
                  <span className="font-mono text-foreground">{selectedEntry.id}</span>
                </div>
              </div>

              {/* Earnings Breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Earnings Breakdown
                </h4>
                <div className="text-xs space-y-1.5 border rounded-md p-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Basic Salary</span>
                    <span className="font-medium text-foreground">{formatCurrency(selectedEntry.basicSalary, curr)}</span>
                  </div>
                  <div className="flex justify-between text-success dark:text-success">
                    <span>Clinical Hazard & Duty Allowances</span>
                    <span className="font-medium">+{formatCurrency(selectedEntry.allowances, curr)}</span>
                  </div>
                  <div className="flex justify-between font-bold pt-1.5 border-t text-foreground">
                    <span>Total Gross Earnings</span>
                    <span>{formatCurrency(selectedEntry.basicSalary + selectedEntry.allowances, curr)}</span>
                  </div>
                </div>
              </div>

              {/* Deductions Breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Statutory Deductions
                </h4>
                <div className="text-xs space-y-1.5 border rounded-md p-3">
                  <div className="flex justify-between text-warning dark:text-warning">
                    <span>PAYE Withholding Tax (State Internal Revenue)</span>
                    <span>-{formatCurrency(Math.round(selectedEntry.taxPensionDeductions * 0.6), curr)}</span>
                  </div>
                  <div className="flex justify-between text-warning dark:text-warning">
                    <span>Statutory Employee Pension (8% Scheme)</span>
                    <span>-{formatCurrency(Math.round(selectedEntry.taxPensionDeductions * 0.4), curr)}</span>
                  </div>
                  <div className="flex justify-between font-bold pt-1.5 border-t text-foreground">
                    <span>Total Deductions</span>
                    <span className="text-warning">-{formatCurrency(selectedEntry.taxPensionDeductions, curr)}</span>
                  </div>
                </div>
              </div>

              {/* Net Pay */}
              <div className="bg-accent border border-primary rounded-md p-3.5 flex justify-between items-center text-sm font-bold">
                <span className="text-foreground">Net Salary Take-Home:</span>
                <span className="text-lg text-primary">{formatCurrency(selectedEntry.netSalary, curr)}</span>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsPayslipModalOpen(false)}>
              Close
            </Button>
            <Button type="button" onClick={handlePrintPayslip} className="gap-2">
              <Printer className="h-4 w-4" />
              Print Payslip
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
