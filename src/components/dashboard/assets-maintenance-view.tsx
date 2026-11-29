"use client";

import { useState } from "react";
import {
  Wrench,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  Filter,
  Eye,
  RefreshCw,
  Activity,
  Cpu,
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
import { useAssetsQuery } from "@/hooks/query/operations";
import { useDebouncedValue } from "@/hooks/query/useDebounceSearch";
import { AppPagination } from "@/components/dashboard/_components/AppPagination";
import {
  useRegisterAssetMutation,
  useLogMaintenanceMutation,
  useUpdateAssetStatusMutation,
} from "@/hooks/mutation/operations";
import {
  PharmacySupplyTabsNav,
  type PharmacySupplyTabKey,
} from "@/components/dashboard/_components/pharmacy/pharmacy-supply-nav";
import type { BiomedicalAsset } from "@/lib/api/assets";

interface AssetsMaintenanceViewProps {
  onSelectTab?: (tab: PharmacySupplyTabKey) => void;
}

export function AssetsMaintenanceView({ onSelectTab }: AssetsMaintenanceViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<BiomedicalAsset | null>(null);

  const debouncedSearch = useDebouncedValue(searchQuery, 350);

  const [registerForm, setRegisterForm] = useState({
    assetTag: "",
    name: "",
    category: "Monitoring",
    department: "Intensive Care Unit (ICU)",
    location: "Bay 3, Room 102",
    serialNumber: "",
    manufacturer: "",
    model: "",
    purchaseDate: new Date().toISOString().split("T")[0],
    warrantyExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    nextServiceDue: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  });

  const [serviceForm, setServiceForm] = useState({
    serviceType: "Preventative Maintenance",
    technician: "",
    notes: "",
    nextServiceDue: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    cost: 150,
  });

  const { data: assets = [], isLoading, refetch } = useAssetsQuery({
    search: debouncedSearch || undefined,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });
  const registerMutation = useRegisterAssetMutation();
  const serviceMutation = useLogMaintenanceMutation();
  const updateStatusMutation = useUpdateAssetStatusMutation();

  const totalAssetsCount = assets.length;
  const paginatedAssets = assets.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const operationalCount = assets.filter((a) => a.status === "OPERATIONAL").length;
  const underMaintenanceCount = assets.filter((a) => a.status === "UNDER_MAINTENANCE" || a.status === "FAULTY").length;
  const calibrationDueCount = assets.filter((a) => a.status === "CALIBRATION_DUE").length;

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!registerForm.name || !registerForm.assetTag) {
      toast.error("Asset name and tag are required");
      return;
    }

    registerMutation.mutate(
      {
        ...registerForm,
        status: "OPERATIONAL",
      },
      {
        onSuccess: () => {
          setIsRegisterModalOpen(false);
          setRegisterForm({
            assetTag: "",
            name: "",
            category: "Monitoring",
            department: "Intensive Care Unit (ICU)",
            location: "Bay 3, Room 102",
            serialNumber: "",
            manufacturer: "",
            model: "",
            purchaseDate: new Date().toISOString().split("T")[0],
            warrantyExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            nextServiceDue: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          });
        },
      }
    );
  }

  function handleLogService(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAsset || !serviceForm.technician) {
      toast.error("Please specify the technician name");
      return;
    }

    serviceMutation.mutate(
      {
        assetId: selectedAsset.id,
        serviceType: serviceForm.serviceType,
        technician: serviceForm.technician,
        notes: serviceForm.notes,
        nextServiceDue: serviceForm.nextServiceDue,
        cost: Number(serviceForm.cost) || 0,
      },
      {
        onSuccess: () => {
          setIsServiceModalOpen(false);
          setSelectedAsset(null);
          setServiceForm({
            serviceType: "Preventative Maintenance",
            technician: "",
            notes: "",
            nextServiceDue: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            cost: 150,
          });
        },
      }
    );
  }

  function handleQuickStatusChange(asset: BiomedicalAsset, newStatus: string) {
    updateStatusMutation.mutate(
      { id: asset.id, status: newStatus },
      {
        onSuccess: () => {
          if (selectedAsset?.id === asset.id) {
            setSelectedAsset({ ...selectedAsset, status: newStatus as any });
          }
        },
      }
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* 4-Tab Unified Navigation Switcher */}
      <PharmacySupplyTabsNav activeTab="assets" onSelectTab={onSelectTab} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-success bg-success-subtle text-success dark:text-success">
              <Wrench className="size-3.5 mr-1" />
              Tab 4: Assets & Biomedical Maintenance
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Clinical Engineering & Equipment Service
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl text-foreground">
            Biomedical Assets & Maintenance
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Track high-value medical devices, preventative service schedules, calibration certificates, and downtime.
          </p>
        </div>
        <Button
          onClick={() => setIsRegisterModalOpen(true)}
          className="gap-2 shrink-0 rounded-lg bg-primary text-primary-foreground font-semibold text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Register Clinical Asset</span>
        </Button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Total Assets</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-success-subtle text-success">
              <Layers className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-foreground">{assets.length} Devices</div>
            <p className="mt-1 text-xs text-muted-foreground">Catalogued hospital machinery</p>
          </CardContent>
        </Card>

        <Card className="border-success bg-success-subtle shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-success dark:text-success">Operational</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-success-subtle text-success">
              <CheckCircle2 className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-success dark:text-success">{operationalCount} Ready</div>
            <p className="mt-1 text-xs text-success/80">Calibrated for clinical treatment</p>
          </CardContent>
        </Card>

        <Card className="border-warning bg-warning-subtle shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-warning dark:text-warning">Maintenance & Repair</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-warning-subtle text-warning">
              <AlertTriangle className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-warning dark:text-warning">{underMaintenanceCount} Units</div>
            <p className="mt-1 text-xs text-warning/80">Service or engineer inspection needed</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Calibration Due</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-info-subtle text-info">
              <Clock className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-foreground">{calibrationDueCount} Units</div>
            <p className="mt-1 text-xs text-muted-foreground">Due within the next 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter */}
      <Card className="border-border bg-card shadow-xs">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              placeholder="Search tag, model, location, brand..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 h-9 text-xs bg-background"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="size-3.5 text-muted-foreground" />
            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full sm:w-44 text-xs bg-background">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="OPERATIONAL">Operational</SelectItem>
                <SelectItem value="UNDER_MAINTENANCE">Under Maintenance</SelectItem>
                <SelectItem value="CALIBRATION_DUE">Calibration Due</SelectItem>
                <SelectItem value="FAULTY">Faulty</SelectItem>
                <SelectItem value="DECOMMISSIONED">Decommissioned</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={() => refetch()} className="h-9 text-xs gap-1">
              <RefreshCw className="size-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Asset Table */}
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Equipment Register & Service Logs</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {totalAssetsCount} biomedical asset{totalAssetsCount === 1 ? "" : "s"} catalogued
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted text-muted-foreground font-semibold">
                <tr>
                  <th className="px-4 py-3">Tag & Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Department & Location</th>
                  <th className="px-4 py-3">Manufacturer & Model</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Next Service Due</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      Loading biomedical assets registry...
                    </td>
                  </tr>
                ) : paginatedAssets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      <Wrench className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                      No assets found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedAssets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-muted transition-colors">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAsset(asset);
                            setIsDetailsModalOpen(true);
                          }}
                          className="font-bold text-foreground hover:underline text-left cursor-pointer"
                        >
                          {asset.name}
                        </button>
                        <div className="text-xs text-muted-foreground font-mono">{asset.assetTag}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-xs">
                          {asset.category}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="text-foreground font-medium">{asset.department}</div>
                        <div className="text-muted-foreground text-xs">{asset.location}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="text-foreground">{asset.manufacturer}</div>
                        <div className="text-muted-foreground text-xs">Model: {asset.model}</div>
                      </td>
                      <td className="px-4 py-3">
                        {asset.status === "OPERATIONAL" ? (
                          <Badge className="bg-success-subtle text-success border-success text-xs">
                            Operational
                          </Badge>
                        ) : asset.status === "UNDER_MAINTENANCE" ? (
                          <Badge className="bg-warning-subtle text-warning border-warning text-xs">
                            Under Service
                          </Badge>
                        ) : asset.status === "CALIBRATION_DUE" ? (
                          <Badge className="bg-info-subtle text-info border-info text-xs">
                            Calibration Due
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="text-xs">{asset.status}</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                        <div className="flex items-center gap-1">
                          <Calendar className="size-3 text-muted-foreground" />
                          <span>
                            {asset.nextServiceDue
                              ? new Date(asset.nextServiceDue).toLocaleDateString()
                              : "Not scheduled"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs gap-1"
                            onClick={() => {
                              setSelectedAsset(asset);
                              setIsDetailsModalOpen(true);
                            }}
                          >
                            <Eye className="size-3" />
                            Details
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2.5 text-xs gap-1"
                            onClick={() => {
                              setSelectedAsset(asset);
                              setIsServiceModalOpen(true);
                            }}
                          >
                            <Wrench className="size-3" />
                            Log Service
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {totalAssetsCount > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border text-xs text-muted-foreground">
              <span>
                Showing {Math.min((currentPage - 1) * pageSize + 1, totalAssetsCount)} to{" "}
                {Math.min(currentPage * pageSize, totalAssetsCount)} of {totalAssetsCount} assets
              </span>
              <AppPagination
                page={currentPage}
                limit={pageSize}
                total={totalAssetsCount}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Asset Details & Status Modal */}
      <Dialog open={isDetailsModalOpen} onOpenChange={setIsDetailsModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Cpu className="size-5 text-primary" />
              Biomedical Device Details: {selectedAsset?.assetTag}
            </DialogTitle>
            <DialogDescription>
              Complete hardware specs, location assignment, warranty, and maintenance status.
            </DialogDescription>
          </DialogHeader>

          {selectedAsset && (
            <div className="space-y-4 py-2 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-muted p-3 rounded-lg border border-border">
                <div>
                  <span className="text-muted-foreground">Device Name:</span>
                  <p className="font-bold text-foreground text-sm">{selectedAsset.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Category:</span>
                  <p className="font-semibold text-foreground">{selectedAsset.category}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Manufacturer:</span>
                  <p className="font-medium text-foreground">{selectedAsset.manufacturer} ({selectedAsset.model})</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Serial Number:</span>
                  <p className="font-mono text-foreground">{selectedAsset.serialNumber || "N/A"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Department:</span>
                  <p className="font-medium text-foreground">{selectedAsset.department}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Physical Location:</span>
                  <p className="font-medium text-foreground">{selectedAsset.location}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Warranty Expiry:</span>
                  <p className="font-mono text-foreground">
                    {selectedAsset.warrantyExpiry ? new Date(selectedAsset.warrantyExpiry).toLocaleDateString() : "Lifetime / Not recorded"}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Next Service Due:</span>
                  <p className="font-mono text-foreground font-semibold">
                    {selectedAsset.nextServiceDue ? new Date(selectedAsset.nextServiceDue).toLocaleDateString() : "Not scheduled"}
                  </p>
                </div>
              </div>

              {/* Status Change Control */}
              <div className="space-y-1.5 p-3 rounded-lg border border-border bg-background">
                <Label className="text-xs font-semibold">Operational Status</Label>
                <div className="flex items-center gap-2">
                  <Select
                    value={selectedAsset.status}
                    onValueChange={(newStatus) => handleQuickStatusChange(selectedAsset, newStatus)}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPERATIONAL">Operational (Ready for Clinical Care)</SelectItem>
                      <SelectItem value="UNDER_MAINTENANCE">Under Maintenance / Service</SelectItem>
                      <SelectItem value="CALIBRATION_DUE">Calibration Due</SelectItem>
                      <SelectItem value="FAULTY">Faulty / Out of Service</SelectItem>
                      <SelectItem value="DECOMMISSIONED">Decommissioned</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setIsDetailsModalOpen(false)}>
              Close
            </Button>
            <Button
              type="button"
              className="bg-primary text-primary-foreground"
              onClick={() => {
                setIsDetailsModalOpen(false);
                setIsServiceModalOpen(true);
              }}
            >
              <Wrench className="size-3.5 mr-1.5" />
              Log Maintenance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Register Asset Modal */}
      <Dialog open={isRegisterModalOpen} onOpenChange={setIsRegisterModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Register Biomedical Asset</DialogTitle>
            <DialogDescription>
              Add a clinical machine, monitor, or diagnostic device to the asset management register.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRegister} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="assetTag">Asset Tag / Identifier *</Label>
                <Input
                  id="assetTag"
                  placeholder="e.g. BIO-ECG-008"
                  value={registerForm.assetTag}
                  onChange={(e) => setRegisterForm({ ...registerForm, assetTag: e.target.value })}
                  required
                  className="text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="name">Asset Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g. GE Healthcare Patient Monitor"
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                  required
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={registerForm.category}
                  onValueChange={(val) => setRegisterForm({ ...registerForm, category: val })}
                >
                  <SelectTrigger id="category" className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Monitoring">Patient Monitoring</SelectItem>
                    <SelectItem value="Ventilation">Ventilation & Respiratory</SelectItem>
                    <SelectItem value="Imaging">Diagnostic Imaging</SelectItem>
                    <SelectItem value="Surgical">Surgical Theatre</SelectItem>
                    <SelectItem value="Dialysis">Renal / Dialysis</SelectItem>
                    <SelectItem value="Laboratory">Laboratory Analyzer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  placeholder="e.g. Intensive Care Unit"
                  value={registerForm.department}
                  onChange={(e) => setRegisterForm({ ...registerForm, department: e.target.value })}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="manufacturer">Manufacturer</Label>
                <Input
                  id="manufacturer"
                  placeholder="e.g. Philips / GE / Mindray"
                  value={registerForm.manufacturer}
                  onChange={(e) => setRegisterForm({ ...registerForm, manufacturer: e.target.value })}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  placeholder="e.g. IntelliVue MX750"
                  value={registerForm.model}
                  onChange={(e) => setRegisterForm({ ...registerForm, model: e.target.value })}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="location">Room / Physical Location</Label>
                <Input
                  id="location"
                  placeholder="e.g. ICU Bay 4"
                  value={registerForm.location}
                  onChange={(e) => setRegisterForm({ ...registerForm, location: e.target.value })}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="serialNumber">Serial Number</Label>
                <Input
                  id="serialNumber"
                  placeholder="e.g. SN-982103819"
                  value={registerForm.serialNumber}
                  onChange={(e) => setRegisterForm({ ...registerForm, serialNumber: e.target.value })}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="warrantyExpiry">Warranty Expiry</Label>
                <Input
                  id="warrantyExpiry"
                  type="date"
                  value={registerForm.warrantyExpiry}
                  onChange={(e) => setRegisterForm({ ...registerForm, warrantyExpiry: e.target.value })}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nextServiceDue">Next Service Due</Label>
                <Input
                  id="nextServiceDue"
                  type="date"
                  value={registerForm.nextServiceDue}
                  onChange={(e) => setRegisterForm({ ...registerForm, nextServiceDue: e.target.value })}
                  className="text-xs"
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsRegisterModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={registerMutation.isPending} className="bg-primary text-primary-foreground">
                {registerMutation.isPending ? "Registering..." : "Register Device"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Log Service Modal */}
      <Dialog open={isServiceModalOpen} onOpenChange={setIsServiceModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Log Maintenance & Calibration</DialogTitle>
            <DialogDescription>
              Record maintenance service for {selectedAsset?.name} ({selectedAsset?.assetTag}).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogService} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label htmlFor="serviceType">Service Type</Label>
              <Select
                value={serviceForm.serviceType}
                onValueChange={(val) => setServiceForm({ ...serviceForm, serviceType: val })}
              >
                <SelectTrigger id="serviceType" className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Preventative Maintenance">Preventative Maintenance</SelectItem>
                  <SelectItem value="Calibration & Certification">Calibration & Certification</SelectItem>
                  <SelectItem value="Emergency Repair">Emergency Repair</SelectItem>
                  <SelectItem value="Software & Firmware Upgrade">Software / Firmware Upgrade</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="technician">Lead Biomedical Engineer / Tech *</Label>
              <Input
                id="technician"
                placeholder="e.g. Eng. Adeyemi Okon"
                value={serviceForm.technician}
                onChange={(e) => setServiceForm({ ...serviceForm, technician: e.target.value })}
                required
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cost">Service Cost (₦)</Label>
                <Input
                  id="cost"
                  type="number"
                  value={serviceForm.cost}
                  onChange={(e) => setServiceForm({ ...serviceForm, cost: Number(e.target.value) })}
                  className="text-xs font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nextDate">Next Calibration Due</Label>
                <Input
                  id="nextDate"
                  type="date"
                  value={serviceForm.nextServiceDue}
                  onChange={(e) => setServiceForm({ ...serviceForm, nextServiceDue: e.target.value })}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Inspection & Safety Test Notes</Label>
              <Textarea
                id="notes"
                placeholder="Passed electrical safety test, sensor recalibrated, fresh filters installed..."
                rows={3}
                value={serviceForm.notes}
                onChange={(e) => setServiceForm({ ...serviceForm, notes: e.target.value })}
                className="text-xs"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsServiceModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={serviceMutation.isPending} className="bg-primary text-primary-foreground">
                {serviceMutation.isPending ? "Recording..." : "Save Maintenance Record"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
