"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Globe,
  MoreVertical,
  Network,
  Pencil,
  Plus,
  Radio,
  Search,
  Trash2,
  Truck,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/stores/auth-store";
import {
  useGetPaginatedTransfers,
  useGetPaginatedTenantConnections,
  useGetPaginatedTenantWithoutConnections,
} from "@/hooks/query/transfers";
import { useUpdateTransferStatusMutation } from "@/hooks/mutation/transfers";
import type {
  PatientTransfer,
  PatientTransferStatus,
  TenantConnection,
  TransferUrgency,
} from "@/lib/api/transfers";
import { TransferDetailsDialog } from "./_components/transfers/transfer-details-dialog";
import { InitiateTransferDialog } from "./_components/transfers/initiate-transfer-dialog";
import { EditTransferDialog } from "./_components/transfers/edit-transfer-dialog";
import { DeleteTransferDialog } from "./_components/transfers/delete-transfer-dialog";
import { ConnectionRequestDialog } from "./_components/transfers/connection-request-dialog";
import { NetworkFacilityCard } from "./_components/transfers/network-facility-card";
import { TransferCardList } from "./_components/transfers/transfer-card";

const URGENCY_STYLES: Record<TransferUrgency, string> = {
  LOW: "bg-slate-500/10 text-slate-600 border-slate-500/30",
  MEDIUM: "bg-sky-500/10 text-sky-600 border-sky-500/30",
  HIGH: "bg-amber-500/10 text-amber-600 border-amber-500/30 font-semibold",
  EMERGENCY: "bg-rose-500/10 text-rose-600 border-rose-500/30 font-bold",
};

const STATUS_STYLES: Record<PatientTransferStatus, string> = {
  PENDING: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  APPROVED: "bg-sky-500/10 text-sky-600 border-sky-500/30",
  IN_TRANSIT: "bg-indigo-500/10 text-indigo-600 border-indigo-500/30 font-bold",
  COMPLETED:
    "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-bold",
  REJECTED: "bg-rose-500/10 text-rose-600 border-rose-500/30",
  CANCELLED: "bg-slate-500/10 text-slate-600 border-slate-500/30",
};

export function PatientTransfersView() {
  const currentTenant = useAuthStore((state) => state.tenant);

  const [activeMainTab, setActiveMainTab] = useState<"transfers" | "network">(
    "transfers",
  );

  // Transfer Modals
  const [intitaitedPartner, setInitiatedPartner] = useState<{
    partnerId: string;
    partnerName: string;
  }>({
    partnerId: "",
    partnerName: "",
  });
  const [isInitiateOpen, setIsInitiateOpen] = useState(false);
  const [selectedTransferForView, setSelectedTransferForView] =
    useState<PatientTransfer | null>(null);
  const [selectedTransferForEdit, setSelectedTransferForEdit] =
    useState<PatientTransfer | null>(null);
  const [selectedTransferForDelete, setSelectedTransferForDelete] =
    useState<PatientTransfer | null>(null);

  // Network Connection Modal
  const [isConnectOpen, setIsConnectOpen] = useState(false);

  // Paginated Transfers Query
  const {
    data: transfersData,
    isLoading: isTransfersLoading,
    query: transferQuery,
    updateQuery: updateTransferQuery,
  } = useGetPaginatedTransfers();

  const transfers = (transfersData?.data?.result ?? []) as PatientTransfer[];
  const transfersTotal = transfersData?.data?.total ?? 0;
  const calculatedTransferPages =
    Math.ceil(transfersTotal / (transferQuery.limit || 10)) || 1;
  const transferTotalPages = transfersData?.data?.totalInDb
    ? Math.min(transfersData.data.totalInDb, calculatedTransferPages)
    : calculatedTransferPages;

  // Paginated Connections Query
  const {
    data: connectionsData,
    isLoading: isConnectionsLoading,
    query: connectionQuery,
    updateQuery: updateConnectionQuery,
  } = useGetPaginatedTenantConnections();

  const connections = (connectionsData?.data?.result ??
    []) as TenantConnection[];

  const connectionsTotal = connectionsData?.data?.total ?? 0;
  const calculatedConnectionPages =
    Math.ceil(connectionsTotal / (connectionQuery.limit || 10)) || 1;
  const connectionTotalPages = connectionsData?.data?.totalInDb
    ? Math.min(connectionsData.data.totalInDb, calculatedConnectionPages)
    : calculatedConnectionPages;

  const currentTransferStatus = transferQuery.status || "ALL";

  function handleTransferStatusFilter(status: string) {
    updateTransferQuery({
      status: status === "ALL" ? undefined : status,
      page: 1,
    });
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold"
            >
              <Truck className="size-3.5 mr-1" />
              Inter-Facility Transfer Network
            </Badge>
            <span className="text-xs text-muted-foreground font-semibold">
              Total Logged: {transfersTotal} Transfers
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
            Inter-Facility Patient Transfers
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Coordinate ambulance dispatches, bilateral hospital network
            referrals, transit logs, and partner clinical handovers.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            onClick={() => setIsConnectOpen(true)}
            variant="outline"
            className="gap-2 rounded-xl border-border/80 font-semibold shadow-xs hover:bg-muted"
          >
            <Network className="size-4 text-teal-600" />
            <span>Connect Facility</span>
          </Button>

          <Button
            onClick={() => {
              setInitiatedPartner({ partnerId: "", partnerName: "" });
              setIsInitiateOpen(true);
            }}
            className="gap-2 bg-gradient-to-r from-sky-600 to-teal-600 text-white shadow-md shadow-sky-600/20 rounded-xl font-semibold"
          >
            <Plus className="size-4" />
            <span>Initiate Transfer</span>
          </Button>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <Tabs
        value={activeMainTab}
        onValueChange={(v) => setActiveMainTab(v as any)}
        className="w-full space-y-6"
      >
        <TabsList className="grid grid-cols-2 max-w-md h-11 p-1 bg-muted/60 rounded-2xl">
          <TabsTrigger
            value="transfers"
            className="rounded-xl text-xs font-bold gap-2 data-[state=active]:bg-card data-[state=active]:shadow-xs"
          >
            <Truck className="size-3.5 text-sky-500" />
            Patient Transfers ({transfersTotal})
          </TabsTrigger>
          <TabsTrigger
            value="network"
            className="rounded-xl text-xs font-bold gap-2 data-[state=active]:bg-card data-[state=active]:shadow-xs"
          >
            <Building2 className="size-3.5 text-teal-500" />
            Connected Facilities ({connectionsTotal})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: TRANSFERS */}
        <TabsContent value="transfers" className="space-y-6">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-4">
            <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    In-Transit Ambulances
                  </p>
                  <p className="text-2xl font-extrabold text-indigo-600 mt-0.5">
                    {transfers.filter((t) => t.status === "IN_TRANSIT").length}
                  </p>
                </div>
                <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
                  <Ambulance className="size-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Pending Dispatches
                  </p>
                  <p className="text-2xl font-extrabold text-amber-600 mt-0.5">
                    {transfers.filter((t) => t.status === "PENDING").length}
                  </p>
                </div>
                <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                  <Clock className="size-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Completed Transfers
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-600 mt-0.5">
                    {transfers.filter((t) => t.status === "COMPLETED").length}
                  </p>
                </div>
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="size-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Total Logged
                  </p>
                  <p className="text-2xl font-extrabold text-foreground mt-0.5">
                    {transfersTotal}
                  </p>
                </div>
                <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
                  <Truck className="size-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search & Filters */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl shadow-xs">
            <CardContent className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by patient name, destination hospital, or reason..."
                    value={transferQuery.search || ""}
                    onChange={(e) =>
                      updateTransferQuery({ search: e.target.value, page: 1 })
                    }
                    className="pl-9 h-10 rounded-xl bg-background/60 text-xs sm:text-sm"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <div className="w-full sm:w-48">
                    <Select
                      value={transferQuery.direction || "all"}
                      onValueChange={(val) =>
                        updateTransferQuery({
                          direction: val as any,
                          page: 1,
                        })
                      }
                    >
                      <SelectTrigger
                        size="lg"
                        className="h-10 rounded-xl bg-background/60 text-xs font-semibold"
                      >
                        <SelectValue placeholder="All Directions" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="all">All Directions</SelectItem>
                        <SelectItem value="sent">Outgoing (Sent)</SelectItem>
                        <SelectItem value="received">
                          Incoming (Received)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="w-full sm:w-40">
                    <Select
                      value={transferQuery.urgency || "ALL"}
                      onValueChange={(val) =>
                        updateTransferQuery({
                          urgency: val === "ALL" ? undefined : val,
                          page: 1,
                        })
                      }
                    >
                      <SelectTrigger
                        size="lg"
                        className="h-10 rounded-xl bg-background/60 text-xs font-semibold"
                      >
                        <SelectValue placeholder="All Urgencies" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="ALL">All Urgencies</SelectItem>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="EMERGENCY">Emergency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-border/50">
                <span className="text-[11px] font-bold text-muted-foreground mr-1 uppercase tracking-wider">
                  Status:
                </span>
                {(
                  [
                    "ALL",
                    "PENDING",
                    "APPROVED",
                    "IN_TRANSIT",
                    "COMPLETED",
                    "REJECTED",
                    "CANCELLED",
                  ] as const
                ).map((st) => (
                  <button
                    key={st}
                    onClick={() => handleTransferStatusFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      currentTransferStatus === st ||
                      (st === "ALL" && !transferQuery.status)
                        ? "bg-sky-600 text-white shadow-xs"
                        : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {st === "ALL" ? "All Transfers" : st.replace("_", " ")}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Transfers Table / Mobile Cards */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-2xl overflow-hidden shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center justify-between">
                <span>Active & Historical Transfer Records</span>
                <Badge variant="secondary" className="text-xs font-semibold">
                  {transfers.length} Results
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {transfersTotal} transfer dispatches recorded across hospital
                logs
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isTransfersLoading ? (
                <div className="py-12 text-center text-muted-foreground">
                  <div className="animate-spin size-6 border-2 border-sky-500 border-t-transparent rounded-full mx-auto mb-2" />
                  <p className="text-xs">Loading transfer logs...</p>
                </div>
              ) : transfers.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <Truck className="mx-auto size-8 text-muted-foreground/40 mb-2" />
                  <p className="font-semibold text-sm">
                    No transfer records found
                  </p>
                  <p className="text-xs">
                    Try adjusting filters or initiate a new inter-facility
                    transfer.
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-y border-border/60 bg-muted/40 text-muted-foreground uppercase font-bold text-[10px] tracking-wider">
                        <tr>
                          <th className="px-5 py-3">Patient & MRN</th>
                          <th className="px-4 py-3">Destination Hospital</th>
                          <th className="px-4 py-3">Mode & Urgency</th>
                          <th className="px-4 py-3">Reason</th>
                          <th className="px-4 py-3">Receiving Doctor</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {transfers.map((t) => (
                          <tr
                            key={t.id}
                            className="hover:bg-muted/30 transition-colors group"
                          >
                            <td className="px-5 py-3.5">
                              <div
                                className="cursor-pointer"
                                onClick={() => setSelectedTransferForView(t)}
                              >
                                <p className="font-semibold text-foreground group-hover:text-sky-600 transition-colors">
                                  {t.patientName}
                                </p>
                                <p className="text-[10px] font-mono text-muted-foreground">
                                  {t.mrn}
                                </p>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-foreground font-medium">
                              {t.destinationFacility}
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <Badge
                                  variant="outline"
                                  className={`${URGENCY_STYLES[t.urgency]} text-[10px]`}
                                >
                                  {t.urgency}
                                </Badge>
                                <Badge
                                  variant="outline"
                                  className="bg-muted text-muted-foreground text-[10px]"
                                >
                                  {t.transportMode.replace("_", " ")}
                                </Badge>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-muted-foreground max-w-[200px] truncate">
                              {t.transferReason}
                            </td>
                            <td className="px-4 py-3.5 text-muted-foreground">
                              {t.receivingDoctor || "Attending Medical Officer"}
                            </td>
                            <td className="px-4 py-3.5">
                              <Badge
                                variant="outline"
                                className={`${STATUS_STYLES[t.status]} text-[10px] cursor-pointer`}
                                onClick={() => setSelectedTransferForView(t)}
                              >
                                {t.status.replace("_", " ")}
                              </Badge>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-xs px-2 gap-1"
                                  onClick={() => setSelectedTransferForView(t)}
                                >
                                  <Eye className="size-3.5 text-sky-500" />
                                  <span className="hidden lg:inline">View</span>
                                </Button>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="size-7 rounded-lg"
                                    >
                                      <MoreVertical className="size-4 text-muted-foreground" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent
                                    align="end"
                                    className="w-48 rounded-xl shadow-lg"
                                  >
                                    <DropdownMenuItem
                                      className="text-xs cursor-pointer gap-2"
                                      onClick={() =>
                                        setSelectedTransferForView(t)
                                      }
                                    >
                                      <Eye className="size-3.5 text-sky-500" />
                                      View Details & Logs
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      className="text-xs cursor-pointer gap-2"
                                      onClick={() =>
                                        setSelectedTransferForEdit(t)
                                      }
                                    >
                                      <Pencil className="size-3.5 text-teal-500" />
                                      Edit Details
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      className="text-xs cursor-pointer gap-2 text-rose-600 focus:text-rose-600"
                                      onClick={() =>
                                        setSelectedTransferForDelete(t)
                                      }
                                    >
                                      <Trash2 className="size-3.5" />
                                      Delete Record
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="md:hidden">
                    <TransferCardList
                      transfers={transfers}
                      onView={(t) => setSelectedTransferForView(t)}
                      onEdit={(t) => setSelectedTransferForEdit(t)}
                      onDelete={(t) => setSelectedTransferForDelete(t)}
                    />
                  </div>
                </>
              )}

              {/* Transfers Pagination */}
              {transferTotalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 p-4">
                  <p className="text-xs text-muted-foreground">
                    Showing Page{" "}
                    <span className="font-semibold text-foreground">
                      {transferQuery.page}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-foreground">
                      {calculatedTransferPages}
                    </span>{" "}
                    ·{" "}
                    <span className="font-semibold text-foreground">
                      {transfersTotal}
                    </span>{" "}
                    total transfers
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-3 text-xs gap-1 rounded-xl"
                      disabled={transferQuery.page <= 1}
                      onClick={() =>
                        updateTransferQuery({ page: transferQuery.page - 1 })
                      }
                    >
                      <ChevronLeft className="size-3.5" />
                      Previous
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from(
                        { length: Math.min(5, calculatedTransferPages) },
                        (_, i) => {
                          let pageNum = i + 1;
                          if (
                            calculatedTransferPages > 5 &&
                            transferQuery.page > 3
                          ) {
                            pageNum = transferQuery.page - 3 + i;
                            if (pageNum > calculatedTransferPages) {
                              pageNum = calculatedTransferPages - (4 - i);
                            }
                          }
                          return (
                            <Button
                              key={pageNum}
                              size="sm"
                              variant={
                                transferQuery.page === pageNum
                                  ? "default"
                                  : "outline"
                              }
                              className={`size-8 p-0 text-xs rounded-xl ${
                                transferQuery.page === pageNum
                                  ? "bg-sky-600 text-white font-bold"
                                  : "text-muted-foreground"
                              }`}
                              onClick={() =>
                                updateTransferQuery({ page: pageNum })
                              }
                            >
                              {pageNum}
                            </Button>
                          );
                        },
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-3 text-xs gap-1 rounded-xl"
                      disabled={transferQuery.page >= calculatedTransferPages}
                      onClick={() =>
                        updateTransferQuery({ page: transferQuery.page + 1 })
                      }
                    >
                      Next
                      <ChevronRight className="size-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: CONNECTED FACILITIES NETWORK */}
        <TabsContent value="network" className="space-y-6">
          {/* Top Network Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Network className="size-5 text-teal-600" />
                Inter-Tenant Bilateral Facility Network
              </h2>
              <p className="text-xs text-muted-foreground">
                Partner hospitals verified on the network can seamlessly
                transfer patients and electronic health summaries.
              </p>
            </div>

            <Button
              onClick={() => setIsConnectOpen(true)}
              className="rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 text-white font-semibold shadow-md gap-2"
            >
              <Plus className="size-4" />
              Connect New Facility
            </Button>
          </div>

          {/* Connection Filter Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-muted-foreground mr-1 uppercase">
              Filter:
            </span>
            {(
              [
                { label: "All Network Connections", val: "all" },
                { label: "Sent Connection Requests", val: "sent" },
                { label: "Incoming Requests", val: "received" },
              ] as const
            ).map((f) => (
              <button
                key={f.val}
                onClick={() =>
                  updateConnectionQuery({ type: f.val as any, page: 1 })
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  (connectionQuery.type || "all") === f.val
                    ? "bg-teal-600 text-white shadow-xs"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Connections Grid */}
          {isConnectionsLoading ? (
            <div className="py-16 text-center text-muted-foreground">
              <div className="animate-spin size-6 border-2 border-teal-600 border-t-transparent rounded-full mx-auto mb-2" />
              <p className="text-xs">Loading facility network...</p>
            </div>
          ) : connections.length === 0 ? (
            <Card className="border-border/60 bg-card/60 rounded-2xl p-8 text-center">
              <Building2 className="size-10 text-muted-foreground/40 mx-auto mb-3" />
              <h3 className="font-bold text-sm text-foreground">
                No Connected Partner Facilities
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">
                You haven't established connections with partner health
                facilities yet. Use "Connect Facility" to search and send
                bilateral partnership requests.
              </p>
              <Button
                onClick={() => setIsConnectOpen(true)}
                size="sm"
                className="mt-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold"
              >
                Connect Hospital
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {connections
                .filter((conn) => {
                  const partner =
                    conn.requesterTenantId === currentTenant?.id
                      ? conn.receiverTenant
                      : conn.requesterTenant;
                  return partner && partner.id !== currentTenant?.id;
                })
                .map((conn) => (
                  <NetworkFacilityCard
                    key={conn.id}
                    connection={conn}
                    currentTenantId={currentTenant?.id}
                    onInitiateTransfer={(partnerTenantId, partnerName) => {
                      if (partnerTenantId === currentTenant?.id) return;
                      setInitiatedPartner({
                        partnerId: partnerTenantId,
                        partnerName: partnerName,
                      });
                      setIsInitiateOpen(true);
                    }}
                  />
                ))}
            </div>
          )}

          {/* Connections Pagination */}
          {connectionTotalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 pt-4">
              <p className="text-xs text-muted-foreground">
                Showing Page{" "}
                <span className="font-semibold text-foreground">
                  {connectionQuery.page}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground">
                  {calculatedConnectionPages}
                </span>{" "}
                ·{" "}
                <span className="font-semibold text-foreground">
                  {connectionsTotal}
                </span>{" "}
                total connections
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-3 text-xs gap-1 rounded-xl"
                  disabled={connectionQuery.page <= 1}
                  onClick={() =>
                    updateConnectionQuery({ page: connectionQuery.page - 1 })
                  }
                >
                  <ChevronLeft className="size-3.5" />
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-3 text-xs gap-1 rounded-xl"
                  disabled={connectionQuery.page >= calculatedConnectionPages}
                  onClick={() =>
                    updateConnectionQuery({ page: connectionQuery.page + 1 })
                  }
                >
                  Next
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Transfer Modals */}
      <InitiateTransferDialog
        open={isInitiateOpen}
        onOpenChange={(open) => {
          setIsInitiateOpen(open);
          if (!open) {
            setInitiatedPartner({ partnerId: "", partnerName: "" });
          }
        }}
        initiatedPartner={intitaitedPartner}
      />

      <TransferDetailsDialog
        transfer={selectedTransferForView}
        open={!!selectedTransferForView}
        onOpenChange={(open) => !open && setSelectedTransferForView(null)}
        onEdit={(t) => {
          setSelectedTransferForView(null);
          setSelectedTransferForEdit(t);
        }}
        onDelete={(t) => {
          setSelectedTransferForView(null);
          setSelectedTransferForDelete(t);
        }}
      />

      <EditTransferDialog
        transfer={selectedTransferForEdit}
        open={!!selectedTransferForEdit}
        onOpenChange={(open) => !open && setSelectedTransferForEdit(null)}
      />

      <DeleteTransferDialog
        transfer={selectedTransferForDelete}
        open={!!selectedTransferForDelete}
        onOpenChange={(open) => !open && setSelectedTransferForDelete(null)}
      />

      <ConnectionRequestDialog
        open={isConnectOpen}
        onOpenChange={setIsConnectOpen}
      />
    </div>
  );
}
