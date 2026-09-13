"use client";

import { useState } from "react";
import {
  ShieldAlert,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  FileCheck,
  Building2,
  DollarSign,
  Users,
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
import { Textarea } from "@/components/ui/textarea";
import { useHmoProvidersQuery, useHmoClaimsQuery } from "@/hooks/query/operations";
import { usePatientsQuery } from "@/hooks/query/patient";
import {
  useSubmitClaimMutation,
  useUpdateClaimStatusMutation,
} from "@/hooks/mutation/operations";
import type { InsuranceClaim } from "@/lib/api/insurance";

export function InsuranceHmoView() {
  const [activeTab, setActiveTab] = useState<"claims" | "providers">("claims");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<InsuranceClaim | null>(null);

  const [claimForm, setClaimForm] = useState({
    providerName: "Hygeia HMO",
    patientName: "",
    policyNumber: "",
    diagnosis: "",
    amountClaimed: 250,
    preAuthCode: "",
  });

  const [statusForm, setStatusForm] = useState({
    status: "APPROVED",
    amountApproved: 250,
  });

  const { data: providers = [], isLoading: loadingProviders } = useHmoProvidersQuery();
  const { data: claims = [], isLoading: loadingClaims } = useHmoClaimsQuery();
  const { data: patients = [] } = usePatientsQuery();

  const submitMutation = useSubmitClaimMutation();
  const updateStatusMutation = useUpdateClaimStatusMutation(selectedClaim?.id ?? "");

  const filteredClaims = claims.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      c.claimNumber.toLowerCase().includes(q) ||
      c.patientName.toLowerCase().includes(q) ||
      c.providerName.toLowerCase().includes(q) ||
      c.policyNumber.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalClaimed = claims.reduce((acc, c) => acc + (c.amountClaimed || 0), 0);
  const totalApproved = claims
    .filter((c) => c.status === "APPROVED" || c.status === "SETTLED")
    .reduce((acc, c) => acc + (c.amountApproved || c.amountClaimed || 0), 0);
  const pendingCount = claims.filter((c) => c.status === "PENDING").length;

  function handleSubmitClaim(e: React.FormEvent) {
    e.preventDefault();
    if (!claimForm.patientName || !claimForm.policyNumber || !claimForm.diagnosis) {
      toast.error("Please fill patient, policy number, and diagnosis");
      return;
    }

    submitMutation.mutate(
      {
        ...claimForm,
        amountClaimed: Number(claimForm.amountClaimed) || 0,
        currency: "USD",
        status: "PENDING",
      },
      {
        onSuccess: () => {
          setIsSubmitModalOpen(false);
          setClaimForm({
            providerName: "Hygeia HMO",
            patientName: "",
            policyNumber: "",
            diagnosis: "",
            amountClaimed: 250,
            preAuthCode: "",
          });
        },
      }
    );
  }

  function handleUpdateStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedClaim) return;

    updateStatusMutation.mutate(
      {
        status: statusForm.status,
        amountApproved:
          statusForm.status === "APPROVED" || statusForm.status === "SETTLED"
            ? Number(statusForm.amountApproved) || selectedClaim.amountClaimed
            : 0,
      },
      {
        onSuccess: () => {
          setIsStatusModalOpen(false);
          setSelectedClaim(null);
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
            <ShieldAlert className="h-6 w-6 text-primary" />
            Insurance & HMO Claims
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track HMO provider accreditations, pre-authorizations, electronic claim submissions, and tariff adjudications.
          </p>
        </div>
        <Button onClick={() => setIsSubmitModalOpen(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Submit HMO Claim
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Total Claims</span>
              <FileCheck className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">{claims.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">${totalClaimed.toLocaleString()} billed</div>
          </CardContent>
        </Card>

        <Card className="border-amber-500/20 bg-amber-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400">
              <span>Pending Review</span>
              <Clock className="h-4 w-4 text-amber-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {pendingCount}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-amber-600/80">Awaiting HMO adjudication</div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20 bg-emerald-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
              <span>Approved & Settled</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              ${totalApproved.toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-emerald-600/80">Reimbursement secured</div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Active HMOs</span>
              <Building2 className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">{providers.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Accredited health payers</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("claims")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
            activeTab === "claims"
              ? "border-primary text-primary font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Claims & Pre-Auth Submissions ({claims.length})
        </button>
        <button
          onClick={() => setActiveTab("providers")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
            activeTab === "providers"
              ? "border-primary text-primary font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          HMO Providers Directory ({providers.length})
        </button>
      </div>

      {activeTab === "claims" ? (
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search claim #, patient, policy..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-9 w-full sm:w-44">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Statuses</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="SETTLED">Settled</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50 border-y border-border text-xs uppercase text-muted-foreground font-semibold">
                  <tr>
                    <th className="px-4 py-3">Claim #</th>
                    <th className="px-4 py-3">Patient & Policy</th>
                    <th className="px-4 py-3">HMO Provider</th>
                    <th className="px-4 py-3">Diagnosis</th>
                    <th className="px-4 py-3 text-right">Claimed</th>
                    <th className="px-4 py-3 text-right">Approved</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {loadingClaims ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        Loading insurance claims...
                      </td>
                    </tr>
                  ) : filteredClaims.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        No HMO claims found.
                      </td>
                    </tr>
                  ) : (
                    filteredClaims.map((claim) => (
                      <tr key={claim.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-mono font-medium text-foreground">
                          {claim.claimNumber}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">{claim.patientName}</div>
                          <div className="text-xs text-muted-foreground">
                            Pol: {claim.policyNumber}{" "}
                            {claim.preAuthCode ? `• Auth: ${claim.preAuthCode}` : ""}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-foreground">
                          {claim.providerName}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground max-w-[180px] truncate">
                          {claim.diagnosis}
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-foreground">
                          ${claim.amountClaimed.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">
                          {claim.amountApproved ? (
                            <span className="text-emerald-600 dark:text-emerald-400">
                              ${claim.amountApproved.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {claim.status === "APPROVED" ? (
                            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                              Approved
                            </Badge>
                          ) : claim.status === "SETTLED" ? (
                            <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20">
                              Settled
                            </Badge>
                          ) : claim.status === "PENDING" ? (
                            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
                              Pending
                            </Badge>
                          ) : (
                            <Badge variant="destructive">Rejected</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => {
                              setSelectedClaim(claim);
                              setStatusForm({
                                status: claim.status,
                                amountApproved: claim.amountApproved || claim.amountClaimed,
                              });
                              setIsStatusModalOpen(true);
                            }}
                          >
                            Update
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
      ) : (
        /* Providers Tab */
        <Card className="border-border/60 shadow-xs">
          <CardHeader>
            <CardTitle className="text-lg">Accredited Health Maintenance Organizations</CardTitle>
            <CardDescription>
              Registered third-party health insurance payers, tariff tiers, and enrolled patient counts.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50 border-y border-border text-xs uppercase text-muted-foreground font-semibold">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">HMO Name</th>
                    <th className="px-4 py-3">Contact Email</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3 text-center">Active Enrollees</th>
                    <th className="px-4 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {loadingProviders ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                        Loading HMO providers...
                      </td>
                    </tr>
                  ) : providers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                        No HMO providers found.
                      </td>
                    </tr>
                  ) : (
                    providers.map((hmo) => (
                      <tr key={hmo.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-mono font-medium text-foreground">
                          {hmo.code}
                        </td>
                        <td className="px-4 py-3 font-semibold text-foreground">{hmo.name}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{hmo.email}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{hmo.phone}</td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant="outline" className="font-mono">
                            {hmo.activeEnrollees || 0}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                            {hmo.status || "ACTIVE"}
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
      )}

      {/* Submit Claim Modal */}
      <Dialog open={isSubmitModalOpen} onOpenChange={setIsSubmitModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Insurance Claim</DialogTitle>
            <DialogDescription>
              File a pre-authorization or reimbursement claim with an accredited HMO provider.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitClaim} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="provider">HMO Provider</Label>
              <Select
                value={claimForm.providerName}
                onValueChange={(val) => setClaimForm({ ...claimForm, providerName: val })}
              >
                <SelectTrigger id="provider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((p) => (
                    <SelectItem key={p.id} value={p.name}>
                      {p.name} ({p.code})
                    </SelectItem>
                  ))}
                  {providers.length === 0 && (
                    <SelectItem value="Hygeia HMO">Hygeia HMO</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient">Patient Full Name</Label>
              <Input
                id="patient"
                placeholder="e.g. John Doe"
                value={claimForm.patientName}
                onChange={(e) => setClaimForm({ ...claimForm, patientName: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="policyNumber">Policy / Member ID</Label>
                <Input
                  id="policyNumber"
                  placeholder="e.g. HYG-8921-A"
                  value={claimForm.policyNumber}
                  onChange={(e) => setClaimForm({ ...claimForm, policyNumber: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="preAuth">Pre-Auth Code (If Any)</Label>
                <Input
                  id="preAuth"
                  placeholder="e.g. PA-99214"
                  value={claimForm.preAuthCode}
                  onChange={(e) => setClaimForm({ ...claimForm, preAuthCode: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="diagnosis">Primary Clinical Diagnosis / ICD-10</Label>
              <Input
                id="diagnosis"
                placeholder="e.g. Acute Appendicitis / Laparoscopic Appendectomy"
                value={claimForm.diagnosis}
                onChange={(e) => setClaimForm({ ...claimForm, diagnosis: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="amount">Total Claim Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={claimForm.amountClaimed}
                onChange={(e) => setClaimForm({ ...claimForm, amountClaimed: Number(e.target.value) })}
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsSubmitModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitMutation.isPending}>
                {submitMutation.isPending ? "Submitting..." : "Submit Claim"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Update Claim Status Modal */}
      <Dialog open={isStatusModalOpen} onOpenChange={setIsStatusModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Update Claim Adjudication</DialogTitle>
            <DialogDescription>
              Update claim {selectedClaim?.claimNumber} status and approved settlement amount.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="claimStatus">Adjudication Status</Label>
              <Select
                value={statusForm.status}
                onValueChange={(val) => setStatusForm({ ...statusForm, status: val })}
              >
                <SelectTrigger id="claimStatus">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending Adjudication</SelectItem>
                  <SelectItem value="APPROVED">Approved by HMO</SelectItem>
                  <SelectItem value="SETTLED">Settled & Reimbursed</SelectItem>
                  <SelectItem value="REJECTED">Rejected / Dispute</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(statusForm.status === "APPROVED" || statusForm.status === "SETTLED") && (
              <div className="space-y-1.5">
                <Label htmlFor="approvedAmount">Approved Amount ($)</Label>
                <Input
                  id="approvedAmount"
                  type="number"
                  step="0.01"
                  value={statusForm.amountApproved}
                  onChange={(e) =>
                    setStatusForm({ ...statusForm, amountApproved: Number(e.target.value) })
                  }
                  required
                />
              </div>
            )}

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsStatusModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateStatusMutation.isPending}>
                {updateStatusMutation.isPending ? "Updating..." : "Save Adjudication"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
