"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  ImagePlus,
  Loader2,
  MessageSquare,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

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
import { Label } from "@/components/ui/label";
import {
  useCreateTicketMutation,
  useMyTicketsQuery,
  useTicketNotificationsQuery,
} from "@/hooks/query/ticket-admin";
import {
  TicketApi,
  type TicketPriority,
  type TicketStatus,
  type TicketType,
} from "@/lib/api/ticket-admin";
import { uploadImage } from "@/lib/api/upload";

const STATUS_BADGE: Record<TicketStatus, string> = {
  OPEN: "bg-info-subtle text-info border-info",
  IN_PROGRESS: "bg-accent text-primary border-primary",
  WAITING_ON_USER: "bg-warning-subtle text-warning border-warning",
  RESOLVED: "bg-success-subtle text-success border-success",
  CLOSED: "bg-muted text-muted-foreground border-border",
};

interface PendingAttachment {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  storageKey?: string;
}

export default function FeedbackPortalPage() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TicketType>("BUG");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  const { data, isLoading, isError, refetch } = useMyTicketsQuery({
    status: statusFilter || undefined,
    page,
    limit: 15,
  });
  const { data: notifications = [], refetch: refetchNotifications } =
    useTicketNotificationsQuery(true);
  const createMutation = useCreateTicketMutation();

  const tickets = data?.result ?? [];
  const totalPages = data?.totalPages ?? 1;

  async function handleImagePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (attachments.length >= 3) {
      toast.error("Maximum of 3 image attachments allowed");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller");
      return;
    }

    setUploadingImage(true);
    try {
      const uploaded = await uploadImage(file);
      setAttachments((prev) => [
        ...prev,
        {
          fileName: uploaded.fileName ?? file.name,
          mimeType: uploaded.mimeType ?? file.type,
          sizeBytes: uploaded.size ?? file.size,
          url: uploaded.url,
          ...(uploaded.key ? { storageKey: uploaded.key } : {}),
        },
      ]);
      toast.success("Screenshot attached");
    } catch {
      toast.error("Failed to upload image attachment");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 3) {
      toast.error("Title must be at least 3 characters");
      return;
    }
    if (description.trim().length < 10) {
      toast.error("Description must be at least 10 characters");
      return;
    }

    try {
      const created = await createMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        type,
        priority,
        attachments,
      });
      toast.success(`Ticket ${created.ticketNo} submitted`);
      setTitle("");
      setDescription("");
      setType("BUG");
      setPriority("MEDIUM");
      setAttachments([]);
      setShowForm(false);
    } catch (err: unknown) {
      const msg =
        (err as { message?: string })?.message ?? "Failed to submit ticket";
      toast.error(msg);
    }
  }

  async function handleMarkRead(id: string) {
    try {
      await TicketApi.markNotificationRead(id);
      await refetchNotifications();
    } catch {
      toast.error("Could not mark notification as read");
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard"
            className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to dashboard
          </Link>
          <h1 className="text-2xl font-semibold text-foreground">
            Feedback & Support Portal
          </h1>
          <p className="text-sm text-muted-foreground">
            Report system issues, complaints, or improvement suggestions.
          </p>
        </div>

        <Button
          onClick={() => setShowForm((v) => !v)}
          className="gap-1.5 self-start sm:self-auto"
        >
          <Plus className="size-4" />
          {showForm ? "Close form" : "New ticket"}
        </Button>
      </div>

      {notifications.some((n) => !n.isRead) && (
        <Card className="border-primary/30 bg-accent/40">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Bell className="size-4 text-primary" />
              Recent updates on your tickets
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {notifications
              .filter((n) => !n.isRead)
              .slice(0, 5)
              .map((n) => (
                <div
                  key={n.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-foreground">{n.title}</p>
                    <p className="text-muted-foreground">{n.body}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {n.metadata?.ticketId && (
                      <Link
                        href={`/portal/feedback/${n.metadata.ticketId}`}
                        className="font-semibold text-primary hover:underline"
                      >
                        View ticket
                      </Link>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleMarkRead(n.id)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Submit a new ticket
            </CardTitle>
            <CardDescription>
              Provide clear steps or context so our team can respond quickly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-start gap-2 rounded-md border border-warning bg-warning-subtle p-3 text-xs text-warning">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p>
                <strong>Privacy notice:</strong> Do NOT include patient names,
                MRNs, national IDs, phone numbers, or clinical records in your
                description or screenshots.
              </p>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="ticket-title">Title</Label>
                  <Input
                    id="ticket-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Short summary of the issue or request"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ticket-type">Type</Label>
                  <select
                    id="ticket-type"
                    value={type}
                    onChange={(e) => setType(e.target.value as TicketType)}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="BUG">Bug / Defect</option>
                    <option value="COMPLAINT">Complaint</option>
                    <option value="FEATURE_REQUEST">Feature Request</option>
                    <option value="IMPROVEMENT">Improvement</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ticket-priority">Suggested priority</Label>
                  <select
                    id="ticket-priority"
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as "LOW" | "MEDIUM" | "HIGH")
                    }
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="ticket-desc">Description</Label>
                  <textarea
                    id="ticket-desc"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what happened, expected behavior, and where it occurred (no patient data)..."
                    className="w-full rounded-md border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Screenshots (optional, max 3 images, 5 MB each)</Label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted">
                    {uploadingImage ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="size-3.5" />
                    )}
                    <span>{uploadingImage ? "Uploading..." : "Add image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingImage || attachments.length >= 3}
                      onChange={handleImagePick}
                    />
                  </label>
                </div>

                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((att, idx) => (
                      <div
                        key={`${att.url}-${idx}`}
                        className="flex items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs"
                      >
                        <span className="max-w-44 truncate">{att.fileName}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setAttachments((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          aria-label="Remove attachment"
                          className="text-destructive hover:opacity-80"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Submitting..." : "Submit ticket"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base font-semibold">My tickets</CardTitle>
            <CardDescription>
              Track status, read admin responses, and reply in-thread.
            </CardDescription>
          </div>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="WAITING_ON_USER">Waiting on user</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-md bg-muted/60"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-md border border-destructive/40 bg-destructive-subtle p-4 text-center text-sm text-destructive">
              <p>Could not load your tickets.</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => void refetch()}
              >
                Retry
              </Button>
            </div>
          ) : tickets.length === 0 ? (
            <div className="rounded-md border border-dashed border-border p-8 text-center">
              <MessageSquare className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-2 text-sm font-semibold text-foreground">
                No tickets found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Submit your first issue or suggestion using the New ticket button.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {tickets.map((t) => (
                <Link
                  key={t.id}
                  href={`/portal/feedback/${t.id}`}
                  className="flex flex-col justify-between gap-2 rounded-md border border-border p-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-muted-foreground">
                        {t.ticketNo}
                      </span>
                      <Badge
                        variant="outline"
                        className={STATUS_BADGE[t.status]}
                      >
                        {t.status.replaceAll("_", " ")}
                      </Badge>
                      <Badge variant="outline">{t.type.replaceAll("_", " ")}</Badge>
                    </div>
                    <p className="truncate text-sm font-semibold text-foreground">
                      {t.title}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                    <span>{t._count.comments} replies</span>
                    <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                </Link>
              ))}

              {totalPages > 1 && (
                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
