// components/rota/ShiftSwapsView.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useAcceptShiftSwapMutation,
  useCancelShiftSwapMutation,
  useDecideShiftSwapMutation,
} from "@/hooks/mutation/shift";
import { useShiftSwapsQuery } from "@/hooks/query/shift";
import { ShiftApi, type ShiftSwapRequest, type SwapStatus } from "@/lib/api/shift";
import { useAuthStore } from "@/stores/auth-store";
import {
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Inbox,
  Layers,
  MapPin,
  Plus,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { getShiftTypeBadge } from "./shift-badges";
import { ShiftSwapModal } from "./ShiftSwapModal";

type SwapTab = "INCOMING" | "SENT" | "APPROVALS" | "ALL";

const tabTriggerClass =
  "gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-muted-foreground " +
  "data-[state=active]:bg-primary/10 data-[state=active]:text-primary " +
  "data-[state=active]:shadow-none";

export function ShiftSwapsView() {
  const currentUserId = useAuthStore((state) => state.user?.id);
  const isOwnerOrAdmin = useAuthStore((state) => state.isOwnerOrAdmin());
  const hasAnyPermission = useAuthStore((state) => state.hasAnyPermission);
  const canApprove =
    isOwnerOrAdmin ||
    hasAnyPermission([
      "shift:approve",
      "rota:write",
      "shift:write",
      "ROTA_MANAGE",
      "SHIFT_MANAGE",
      "shift:swap:approve",
      "*",
    ]);

  const [activeTab, setActiveTab] = useState<SwapTab>("INCOMING");

  const [searchQuery, setSearchQuery] = useState("");
  const [rejectModalSwap, setRejectModalSwap] =
    useState<ShiftSwapRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isNewSwapModalOpen, setIsNewSwapModalOpen] = useState(false);

  const { data: allSwaps = [], isLoading, refetch } = useShiftSwapsQuery();

  const acceptMutation = useAcceptShiftSwapMutation();
  const cancelMutation = useCancelShiftSwapMutation();
  const decideMutation = useDecideShiftSwapMutation();

  // Categorize swaps
  const incomingSwaps = useMemo(() => {
    return allSwaps.filter((s) => {
      const isTarget =
        s.targetUserId === currentUserId ||
        (!s.targetUserId && s.requestedById !== currentUserId);
      const isPending =
        s.status === "PENDING_PEER" || s.status === "PENDING_ACCEPTANCE";
      return isTarget && isPending;
    });
  }, [allSwaps, currentUserId]);

  const sentSwaps = useMemo(() => {
    return allSwaps.filter(
      (s) =>
        s.requestedById === currentUserId ||
        s.requestingUserId === currentUserId,
    );
  }, [allSwaps, currentUserId]);

  const approvalSwaps = useMemo(() => {
    return allSwaps.filter(
      (s) => s.status === "PENDING_APPROVAL" || s.status === "ACCEPTED",
    );
  }, [allSwaps]);

  const displayedList = useMemo(() => {
    let list: ShiftSwapRequest[] = [];
    if (activeTab === "INCOMING") list = incomingSwaps;
    else if (activeTab === "SENT") list = sentSwaps;
    else if (activeTab === "APPROVALS") list = approvalSwaps;
    else list = allSwaps;

    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (s) =>
        s.requestedByName?.toLowerCase().includes(q) ||
        s.targetUserName?.toLowerCase().includes(q) ||
        s.shift?.staffName?.toLowerCase().includes(q) ||
        s.reason?.toLowerCase().includes(q) ||
        s.shift?.departmentName?.toLowerCase().includes(q) ||
        s.shift?.locationName?.toLowerCase().includes(q),
    );
  }, [activeTab, incomingSwaps, sentSwaps, approvalSwaps, allSwaps, searchQuery]);

  const handleDeclinePeer = async (swapId: string) => {
    try {
      await ShiftApi.declineSwapRequest(swapId, "Declined by colleague");
      toast.success("Shift swap request declined.");
      refetch();
    } catch {
      toast.error("Failed to decline swap request.");
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectModalSwap) return;
    try {
      await decideMutation.mutateAsync({
        swapId: rejectModalSwap.id,
        decision: "REJECT",
        rejectionReason: rejectionReason.trim() || undefined,
      });
      setRejectModalSwap(null);
      setRejectionReason("");
    } catch {
      // toast handled in mutation
    }
  };

  const getStatusBadgeComponent = (status: SwapStatus) => {
    switch (status) {
      case "PENDING_PEER":
      case "PENDING_ACCEPTANCE":
        return (
          <Badge
            variant="outline"
            className="bg-warning-subtle text-warning dark:text-warning border-warning text-xs font-semibold"
          >
            Waiting for Colleague
          </Badge>
        );
      case "PENDING_APPROVAL":
      case "ACCEPTED":
        return (
          <Badge
            variant="outline"
            className="bg-info-subtle text-info dark:text-info border-info text-xs font-semibold"
          >
            Pending Supervisor Approval
          </Badge>
        );
      case "APPROVED":
        return (
          <Badge
            variant="outline"
            className="bg-success-subtle text-success dark:text-success border-success text-xs font-semibold"
          >
            Approved & Swapped
          </Badge>
        );
      case "REJECTED":
        return (
          <Badge
            variant="outline"
            className="bg-destructive-subtle text-destructive dark:text-destructive border-destructive text-xs font-semibold"
          >
            Rejected
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge
            variant="outline"
            className="bg-muted text-muted-foreground text-xs font-semibold"
          >
            Cancelled
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-xs">
            {status}
          </Badge>
        );
    }
  };

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <ArrowLeftRight className="h-6 w-6 text-primary" />
            <span>Shift Swap Requests & Peer Exchanges</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Coordinate duty exchanges with qualified team members and track
            supervisory approvals.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsNewSwapModalOpen(true)}
          className="gap-1.5 font-semibold shadow-xs"
        >
          <Plus className="h-4 w-4" />
          Request Shift Swap
        </Button>
      </div>

      {/* CHANGED: explicit column layout, tab bar + search in their own block */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as SwapTab)}
        orientation="horizontal"
        className="flex w-full min-w-0 flex-col gap-4"
      >
        <div className="flex w-full flex-col gap-2 rounded-xl border border-border bg-card p-1.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 overflow-x-auto">
            <TabsList className="flex h-auto w-max min-w-full justify-start gap-1 bg-transparent p-0">
              <TabsTrigger value="INCOMING" className={tabTriggerClass}>
                <Inbox className="h-4 w-4" />
                <span>Incoming For Me</span>
                {incomingSwaps.length > 0 && (
                  <span className="ml-1 rounded-full bg-warning-subtle px-1.5 py-0 text-xs font-bold text-warning">
                    {incomingSwaps.length}
                  </span>
                )}
              </TabsTrigger>

              <TabsTrigger value="SENT" className={tabTriggerClass}>
                <Send className="h-4 w-4" />
                <span>My Sent Requests</span>
                {sentSwaps.length > 0 && (
                  <span className="ml-1 rounded-full bg-muted px-1.5 py-0 text-xs font-bold text-foreground">
                    {sentSwaps.length}
                  </span>
                )}
              </TabsTrigger>

              {canApprove && (
                <TabsTrigger value="APPROVALS" className={tabTriggerClass}>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Supervisor Approval Queue</span>
                  {approvalSwaps.length > 0 && (
                    <span className="ml-1 rounded-full bg-info-subtle px-1.5 py-0 text-xs font-bold text-info">
                      {approvalSwaps.length}
                    </span>
                  )}
                </TabsTrigger>
              )}

              <TabsTrigger value="ALL" className={tabTriggerClass}>
                <Layers className="h-4 w-4" />
                <span>All Facility Swaps</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="relative w-full shrink-0 lg:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search swaps by staff or reason…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-xs"
            />
          </div>
        </div>

        {/* Content List */}
        {isLoading ? (
          <div className="py-16 text-center text-xs text-muted-foreground">
            Loading shift swap requests…
          </div>
        ) : displayedList.length === 0 ? (
          <Card className="border-dashed p-12 text-center text-muted-foreground shadow-xs">
            <ArrowLeftRight className="mx-auto h-8 w-8 text-muted-foreground/60 mb-2" />
            <p className="font-semibold text-sm">No swap requests found</p>
            <p className="text-xs mt-1">
              {activeTab === "INCOMING"
                ? "You have no pending swap requests awaiting your acceptance."
                : activeTab === "SENT"
                  ? "You have not submitted any shift swap requests."
                  : activeTab === "APPROVALS"
                    ? "No shift swaps are currently waiting for supervisor decision."
                    : "No shift swap history recorded yet."}
            </p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {displayedList.map((swap) => {
              const shift = swap.shift;
              const isSentByMe =
                swap.requestedById === currentUserId ||
                swap.requestingUserId === currentUserId;
              const isTargetingMe =
                swap.targetUserId === currentUserId ||
                (!swap.targetUserId && !isSentByMe);
              const isPendingPeer =
                swap.status === "PENDING_PEER" ||
                swap.status === "PENDING_ACCEPTANCE";
              const isPendingApproval =
                swap.status === "PENDING_APPROVAL" ||
                swap.status === "ACCEPTED";

              return (
                <Card
                  key={swap.id}
                  className="overflow-hidden border-border hover:border-primary transition-all shadow-xs"
                >
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      {/* Left: Shift & Swap Details */}
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-foreground">
                            {shift
                              ? new Date(shift.shiftDate).toLocaleDateString(
                                undefined,
                                {
                                  weekday: "short",
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                },
                              )
                              : "Assigned Shift"}
                          </span>
                          {shift &&
                            getShiftTypeBadge(
                              shift.shiftType,
                              shift.shiftTemplateName,
                              shift.shiftColor,
                            )}
                          {getStatusBadgeComponent(swap.status)}
                        </div>

                        {/* Shift Info */}
                        {shift && (
                          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1 font-semibold text-foreground">
                              <Clock className="h-3.5 w-3.5 text-primary" />
                              {shift.startTime} – {shift.endTime}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                              {shift.departmentName ||
                                shift.locationName ||
                                shift.wardOrLocation ||
                                "Facility Duty"}
                            </span>
                          </div>
                        )}

                        {/* People Involved */}
                        <div className="flex flex-wrap items-center gap-3 text-xs pt-1 border-t border-border">
                          <span className="text-foreground">
                            <strong>Requested by:</strong>{" "}
                            {swap.requestedByName ||
                              (swap.requestingUser
                                ? `${swap.requestingUser.firstName} ${swap.requestingUser.lastName}`
                                : "Staff member")}
                          </span>

                          <span className="text-muted-foreground">➔</span>

                          <span className="text-foreground">
                            <strong>Proposed Colleague:</strong>{" "}
                            {swap.targetUserName ||
                              (swap.targetUser
                                ? `${swap.targetUser.firstName} ${swap.targetUser.lastName}`
                                : "Open to any colleague")}
                          </span>

                          {swap.approvedByName && (
                            <span className="text-muted-foreground">
                              • <strong>Decided by:</strong>{" "}
                              {swap.approvedByName}
                            </span>
                          )}
                        </div>

                        {/* Reason / Notes */}
                        {swap.reason && (
                          <p className="text-xs text-muted-foreground bg-muted p-2 rounded-lg italic">
                            "{swap.reason}"
                          </p>
                        )}

                        {/* Rejection Feedback */}
                        {swap.rejectionReason && (
                          <p className="text-xs text-destructive dark:text-destructive bg-destructive-subtle p-2 rounded-lg font-medium">
                            Rejection note: {swap.rejectionReason}
                          </p>
                        )}
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Action for Peer (Incoming) */}
                        {isTargetingMe && isPendingPeer && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeclinePeer(swap.id)}
                              className="text-destructive border-destructive hover:bg-destructive-subtle"
                            >
                              <XCircle className="h-4 w-4 mr-1.5" />
                              Decline
                            </Button>

                            <Button
                              size="sm"
                              disabled={acceptMutation.isPending}
                              onClick={async () => {
                                await acceptMutation.mutateAsync(swap.id);
                              }}
                              className="bg-success-subtle hover:bg-success-subtle text-success font-semibold shadow-xs"
                            >
                              <CheckCircle2 className="h-4 w-4 mr-1.5" />
                              {acceptMutation.isPending
                                ? "Accepting…"
                                : "Accept Swap"}
                            </Button>
                          </>
                        )}

                        {/* Action for Sender (Sent) */}
                        {isSentByMe && isPendingPeer && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={cancelMutation.isPending}
                            onClick={async () => {
                              await cancelMutation.mutateAsync(swap.id);
                            }}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <XCircle className="h-4 w-4 mr-1.5" />
                            Cancel Request
                          </Button>
                        )}

                        {/* Action for Supervisor (Approval Queue) */}
                        {canApprove && isPendingApproval && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRejectModalSwap(swap);
                                setRejectionReason("");
                              }}
                              className="text-destructive border-destructive hover:bg-destructive-subtle"
                            >
                              <XCircle className="h-4 w-4 mr-1.5" />
                              Reject
                            </Button>

                            <Button
                              size="sm"
                              disabled={decideMutation.isPending}
                              onClick={async () => {
                                await decideMutation.mutateAsync({
                                  swapId: swap.id,
                                  decision: "APPROVE",
                                });
                              }}
                              className="bg-success-subtle hover:bg-success-subtle text-success font-semibold shadow-xs"
                            >
                              <ShieldCheck className="h-4 w-4 mr-1.5" />
                              {decideMutation.isPending
                                ? "Approving…"
                                : "Approve Swap"}
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </Tabs>

      {/* Supervisor Rejection Modal */}
      <Dialog
        open={!!rejectModalSwap}
        onOpenChange={(open) => !open && setRejectModalSwap(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-destructive" />
              <span>Reject Shift Swap Request</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Provide a reason for rejecting this shift swap. Both staff members
              will be notified and the shift will remain with the original
              assignee.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="reject-reason" className="text-xs font-semibold">
                Rejection Feedback (Optional)
              </Label>
              <Textarea
                id="reject-reason"
                rows={3}
                placeholder="e.g. Department staffing minimums not met, required certification mismatch…"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-between items-center gap-2 pt-2 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRejectModalSwap(null)}
              disabled={decideMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={decideMutation.isPending}
              onClick={handleConfirmReject}
              className="font-semibold"
            >
              {decideMutation.isPending ? "Rejecting…" : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ShiftSwapModal
        open={isNewSwapModalOpen}
        onOpenChange={setIsNewSwapModalOpen}
        onSuccess={() => {
          refetch();
          setActiveTab("SENT");
        }}
      />
    </div>
  );
}