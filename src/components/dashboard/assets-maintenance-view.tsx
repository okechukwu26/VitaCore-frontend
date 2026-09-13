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
import {
  useRegisterAssetMutation,
  useLogMaintenanceMutation,
} from "@/hooks/mutation/operations";
import type { BiomedicalAsset } from "@/lib/api/assets";

export function AssetsMaintenanceView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<BiomedicalAsset | null>(null);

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

  const { data: assets = [], isLoading } = useAssetsQuery();
  const registerMutation = useRegisterAssetMutation();
  const serviceMutation = useLogMaintenanceMutation(selectedAsset?.id ?? "");

  const filteredAssets = assets.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(q) ||
      item.assetTag.toLowerCase().includes(q) ||
      item.department.toLowerCase().includes(q) ||
      item.manufacturer.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const operationalCount = assets.filter((a) => a.status === "OPERATIONAL").length;
  const underMaintenanceCount = assets.filter((a) => a.status === "UNDER_MAINTENANCE" || a.status === "FAULTY").length;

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Wrench className="h-6 w-6 text-primary" />
            Biomedical Assets & Maintenance
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track high-value clinical equipment, service contracts, calibration logs, and downtime.
          </p>
        </div>
        <Button onClick={() => setIsRegisterModalOpen(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Register Asset
        </Button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Total Assets</span>
              <Layers className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">{assets.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Registered biomedical inventory</div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20 bg-emerald-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
              <span>Operational</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {operationalCount}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-emerald-600/80">In clinical use / calibrated</div>
          </CardContent>
        </Card>

        <Card className="border-amber-500/20 bg-amber-500/5 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400">
              <span>Maintenance / Repair</span>
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {underMaintenanceCount}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-amber-600/80">Calibration or repair required</div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs">
              <span>Warranty Coverage</span>
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold">94%</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Active service contracts</div>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tag, model, location..."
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
                  <SelectItem value="OPERATIONAL">Operational</SelectItem>
                  <SelectItem value="UNDER_MAINTENANCE">Under Maintenance</SelectItem>
                  <SelectItem value="FAULTY">Faulty</SelectItem>
                  <SelectItem value="DECOMMISSIONED">Decommissioned</SelectItem>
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
                  <th className="px-4 py-3">Tag & Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Location & Dept</th>
                  <th className="px-4 py-3">Manufacturer & Model</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Next Service</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      Loading biomedical assets registry...
                    </td>
                  </tr>
                ) : filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      No assets found matching your filters.
                    </td>
                  </tr>
                ) : (
                  filteredAssets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">
                        <div className="text-foreground">{asset.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">{asset.assetTag}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-xs">
                          {asset.category}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="text-foreground font-medium">{asset.department}</div>
                        <div className="text-muted-foreground">{asset.location}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="text-foreground">{asset.manufacturer}</div>
                        <div className="text-muted-foreground">Model: {asset.model}</div>
                      </td>
                      <td className="px-4 py-3">
                        {asset.status === "OPERATIONAL" ? (
                          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20">
                            Operational
                          </Badge>
                        ) : asset.status === "UNDER_MAINTENANCE" ? (
                          <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20">
                            Under Service
                          </Badge>
                        ) : (
                          <Badge variant="destructive">{asset.status}</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>
                            {asset.nextServiceDue
                              ? new Date(asset.nextServiceDue).toLocaleDateString()
                              : "N/A"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1 text-xs"
                          onClick={() => {
                            setSelectedAsset(asset);
                            setIsServiceModalOpen(true);
                          }}
                        >
                          <Wrench className="h-3 w-3" />
                          Log Service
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

      {/* Register Asset Modal */}
      <Dialog open={isRegisterModalOpen} onOpenChange={setIsRegisterModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Register Biomedical Asset</DialogTitle>
            <DialogDescription>
              Add a clinical machine, monitor, or diagnostic device to the asset management register.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="assetTag">Asset Tag / Identifier</Label>
                <Input
                  id="assetTag"
                  placeholder="e.g. BIO-ECG-008"
                  value={registerForm.assetTag}
                  onChange={(e) => setRegisterForm({ ...registerForm, assetTag: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="name">Asset Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. GE Healthcare Patient Monitor"
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                  required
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
                  <SelectTrigger id="category">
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
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  placeholder="e.g. IntelliVue MX750"
                  value={registerForm.model}
                  onChange={(e) => setRegisterForm({ ...registerForm, model: e.target.value })}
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
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="serialNumber">Serial Number</Label>
                <Input
                  id="serialNumber"
                  placeholder="e.g. SN-982103819"
                  value={registerForm.serialNumber}
                  onChange={(e) => setRegisterForm({ ...registerForm, serialNumber: e.target.value })}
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
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nextServiceDue">Next Service Due</Label>
                <Input
                  id="nextServiceDue"
                  type="date"
                  value={registerForm.nextServiceDue}
                  onChange={(e) => setRegisterForm({ ...registerForm, nextServiceDue: e.target.value })}
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsRegisterModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={registerMutation.isPending}>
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
          <form onSubmit={handleLogService} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="serviceType">Service Type</Label>
              <Select
                value={serviceForm.serviceType}
                onValueChange={(val) => setServiceForm({ ...serviceForm, serviceType: val })}
              >
                <SelectTrigger id="serviceType">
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
              <Label htmlFor="technician">Lead Biomedical Engineer / Tech</Label>
              <Input
                id="technician"
                placeholder="e.g. Eng. Adeyemi Okon"
                value={serviceForm.technician}
                onChange={(e) => setServiceForm({ ...serviceForm, technician: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cost">Service Cost ($)</Label>
                <Input
                  id="cost"
                  type="number"
                  value={serviceForm.cost}
                  onChange={(e) => setServiceForm({ ...serviceForm, cost: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nextDate">Next Calibration Due</Label>
                <Input
                  id="nextDate"
                  type="date"
                  value={serviceForm.nextServiceDue}
                  onChange={(e) => setServiceForm({ ...serviceForm, nextServiceDue: e.target.value })}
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
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsServiceModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={serviceMutation.isPending}>
                {serviceMutation.isPending ? "Recording..." : "Save Maintenance Record"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
