"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, RotateCcw, Send } from "lucide-react";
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
import {
  useCloseTicketMutation,
  useReopenTicketMutation,
  useReplyTicketMutation,
  useTicketDetailQuery,
} from "@/hooks/query/ticket-admin";
import { getSafeHttpUrl } from "@/lib/safe-url";

export default function FeedbackTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [replyBody, setReplyBody] = useState("");

  const { data: ticket, isLoading, isError, refetch } = useTicketDetailQuery(id);
  const replyMutation = useReplyTicketMutation(id);
  const closeMutation = useCloseTicketMutation(id);
  const reopenMutation = useReopenTicketMutation(id);

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyBody.trim()) return;
    try {
      await replyMutation.mutateAsync({ body: replyBody.trim() });
      setReplyBody("");
      toast.success("Reply posted");
    } catch (err: unknown) {
      toast.error(
        (err as { message?: string })?.message ?? "Failed to post reply",
      );
    }
  }

  async function handleClose() {
    try {
      await closeMutation.mutateAsync();
      toast.success("Ticket closed");
    } catch (err: unknown) {
      toast.error(
        (err as { message?: string })?.message ?? "Failed to close ticket",
      );
    }
  }

  async function handleReopen() {
    try {
      await reopenMutation.mutateAsync();
      toast.success("Ticket reopened");
    } catch (err: unknown) {
      toast.error(
        (err as { message?: string })?.message ??
          "Could not reopen ticket (7-day window may have passed)",
      );
    }
  }

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-4xl space-y-4 p-4 sm:p-6">
        <div className="h-32 animate-pulse rounded-lg bg-muted/60" />
        <div className="h-64 animate-pulse rounded-lg bg-muted/60" />
      </main>
    );
  }

  if (isError || !ticket) {
    return (
      <main className="mx-auto w-full max-w-4xl p-4 sm:p-6">
        <Card className="border-destructive/40 bg-destructive-subtle">
          <CardContent className="p-6 text-center text-sm text-destructive">
            <p>Unable to load this ticket.</p>
            <Button
              size="sm"
              variant="outline"
              className="mt-3"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const canClose = ticket.status !== "CLOSED";
  const canReopen =
    ticket.status === "RESOLVED" || ticket.status === "CLOSED";

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/portal/feedback"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to my tickets
        </Link>

        <div className="flex items-center gap-2">
          {canClose && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleClose}
              disabled={closeMutation.isPending}
              className="gap-1.5"
            >
              <CheckCircle2 className="size-3.5" />
              Close ticket
            </Button>
          )}
          {canReopen && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleReopen}
              disabled={reopenMutation.isPending}
              className="gap-1.5"
            >
              <RotateCcw className="size-3.5" />
              Reopen (within 7d)
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-muted-foreground">
              {ticket.ticketNo}
            </span>
            <Badge variant="outline">{ticket.status.replaceAll("_", " ")}</Badge>
            <Badge variant="outline">{ticket.type.replaceAll("_", " ")}</Badge>
            <Badge variant="outline">{ticket.priority}</Badge>
          </div>
          <CardTitle className="text-xl font-semibold">{ticket.title}</CardTitle>
          <CardDescription>
            Submitted on {new Date(ticket.createdAt).toLocaleString()}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="whitespace-pre-wrap text-sm text-foreground">
            {ticket.description}
          </p>

          {ticket.attachments.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground">
                Attachments
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {ticket.attachments.map((att) => {
                  const safeUrl = getSafeHttpUrl(att.url);
                  return safeUrl ? (
                    <a
                      key={att.id}
                      href={safeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-md border border-border"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={safeUrl}
                        alt={att.fileName}
                        className="h-32 w-full object-cover"
                      />
                    </a>
                  ) : null;
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Conversation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {ticket.comments.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No replies yet. Support responses will appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {ticket.comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-md border border-border bg-muted/30 p-3 text-sm"
                >
                  <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {c.author.firstName} {c.author.lastName}
                    </span>
                    <span>{new Date(c.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-foreground">{c.body}</p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleReply} className="space-y-2 pt-2">
            <textarea
              rows={3}
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder="Write a reply..."
              className="w-full rounded-md border border-input bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              required
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                loading={replyMutation.isPending}
                className="gap-1.5"
              >
                {!replyMutation.isPending && <Send className="size-3.5" />}
                {replyMutation.isPending ? "Sending..." : "Send reply"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
