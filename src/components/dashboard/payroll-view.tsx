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

export function PayrollView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isRunModalOpen, setIsRunModalOpen] = useState(false);
  const [cycleMonth, setCycleMonth] = useState("September");
  const [cycleYear, setCycleYear] = useState("2026");

  const { data: payroll, isLoading } = usePayrollSummaryQuery();
  const runMutation = useRunPayrollMutation();

  const entries = payroll?.staffEntries || [];
  const filteredEntries = entries.filter((e) => {
    const q = searchQuery.toLowerCase();
    return e.staffName.toLowerCase().includes(q) || e.role.toLowerCase().includes(q);
  });

  function handleRunPayroll(e: React.FormEvent) {
    e.preventDefault();
    runMutation.mutate(
      { cycleMonth, cycleYear },
      {
        onSuccess: () => {
          setIsRunModalOpen(false);
        },
      }
    );
  }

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
            Compute salaries, statutory pension deductions, tax withholdings, allowances, and disburse staff compensation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsRunModalOpen(true)} className="gap-2">
            <Play className="h-4 w-4" />
            Run Payroll Cycle
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Active Cycle</span>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-xl font-bold">{payroll?.currentCycle ?? "September 2026"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                {payroll?.status ?? "PROCESSED"}
              </Badge>
              <span className="text-xs text-muted-foreground">{payroll?.totalStaff ?? 4} Staff on roster</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Total Gross Pay</span>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">
              ${(payroll?.totalGrossPay ?? 14500000).toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Basic + hazard & shift allowances</div>
          </CardContent>
        </Card>

        <Card className="border-amber-500/20 bg-amber-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400">
              <span>Tax & Deductions</span>
              <TrendingDown className="h-4 w-4 text-amber-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              ${(payroll?.totalDeductions ?? 1850000).toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-amber-600/80">PAYE tax + statutory pension</div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20 bg-emerald-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
              <span>Net Disbursement</span>
              <DollarSign className="h-4 w-4 text-emerald-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              ${(payroll?.totalNetPay ?? 12650000).toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-emerald-600/80">Disbursed to staff bank accounts</div>
          </CardContent>
        </Card>
      </div>

      {/* Staff Payroll Entries Table */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search staff name, role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="text-xs text-muted-foreground">
              Currency: <span className="font-semibold text-foreground">{payroll?.currency ?? "NGN"}</span>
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
                  <th className="px-4 py-3 text-right font-bold text-foreground">Net Pay</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      Loading staff payroll schedule...
                    </td>
                  </tr>
                ) : filteredEntries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      No payroll records found.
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
                        ${entry.basicSalary.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right text-emerald-600 dark:text-emerald-400">
                        +${entry.allowances.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right text-amber-600 dark:text-amber-400">
                        -${entry.taxPensionDeductions.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        ${entry.netSalary.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                          {entry.status}
                        </Badge>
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
              Calculate salary components, tax witholdings, and post salary disbursement entries.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRunPayroll} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="month">Billing Month</Label>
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
              <div className="font-semibold text-foreground">Disbursement Confirmation</div>
              <p>
                Executing this cycle will compute tax at statutory rates and generate bank transfer payment schedules for all {payroll?.totalStaff ?? 4} staff members.
              </p>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsRunModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={runMutation.isPending} className="gap-2">
                <Play className="h-4 w-4" />
                {runMutation.isPending ? "Executing..." : "Process Cycle"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
