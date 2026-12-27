"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useVerifyInviteToken } from "@/hooks/query/invite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Loader2,
  ShieldAlert,
  MailCheck,
  Building2,
  UserCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Lock,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { useAcceptInvite, useRejectInvite } from "@/hooks/mutation/invite";
import { AxiosError } from "@/interface/http";
import { AcceptInviteInput, acceptInviteSchema } from "@/interface/invite";

type ViewState =
  | "verifying"
  | "invalid"
  | "review"
  | "set-password"
  | "accepted"
  | "declined";

const InviteConfirmation = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [view, setView] = useState<ViewState>("verifying");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { data, isLoading, isError, error } = useVerifyInviteToken(token);
  const { mutate: acceptInvite, isPending: isAccepting } = useAcceptInvite();
  const { mutate: declineInvite, isPending: isDeclining } = useRejectInvite();

  const err = error as AxiosError;

  const form = useForm<AcceptInviteInput>({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { password: "", confirmPassword: "", rawToken: "" },
  });

  useEffect(() => {
    if (!token) {
      setView("invalid");
    } else {
      form.setValue("rawToken", token);
    }
  }, [token]);

  useEffect(() => {
    if (isLoading || !token) return;

    if (isError || !data) {
      setView("invalid");
      return;
    }

    setView("review");
  }, [data, isError, isLoading, token]);

  const handleSubmitPassword = form.handleSubmit((values) => {
    if (!token) return;
    acceptInvite(
      { rawToken: token, password: values.password },
      {
        onSuccess: () => {
          toast.success("Invite accepted");
          router.push("/login?tab=staff");
        },
        onError: (err: any) => {
          toast.error(err.message ?? "Couldn't accept this invite");
        },
      },
    );
  });

  const handleDecline = () => {
    if (!token) return;
    declineInvite(token, {
      onSuccess: () => {
        setView("declined");
      },
      onError: (err: any) => {
        toast.error(err.message ?? "Couldn't decline this invite");
      },
    });
  };

  const invalidReasonCopy: Record<string, string> = {
    EXPIRED:
      "This invitation has expired. Ask whoever invited you to send a new one.",
    ALREADY_ACCEPTED: "This invitation has already been accepted.",
    REVOKED: "This invitation has been withdrawn by the organization.",
    NOT_FOUND: "We couldn't find an invitation matching this link.",
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-8">
        {/* Verifying */}
        {view === "verifying" && (
          <div className="flex flex-col items-center py-8 text-center">
            <Loader2 className="mb-4 h-8 w-8 animate-spin text-primary" />
            <p className="font-medium text-foreground">Verifying your invite…</p>
            <p className="mt-1 text-sm text-muted-foreground">
              This will only take a moment.
            </p>
          </div>
        )}

        {/* Invalid token */}
        {view === "invalid" && (
          <div className="flex flex-col items-center py-4 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <ShieldAlert className="h-6 w-6 text-destructive" />
            </div>
            <p className="font-semibold text-foreground">
              {!token ? "Invalid invite link" : "This invite isn't valid"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {!token
                ? "The link you followed is missing required information."
                : (err?.response?.data.message ??
                  error?.message ??
                  "We couldn't verify this invitation.")}
            </p>
            <Button
              className="mt-6 rounded-lg"
              onClick={() => router.push("/")}
            >
              Back to home
            </Button>
          </div>
        )}

        {/* Review — invite details, choose accept or decline */}
        {view === "review" && data && (
          <div>
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                <MailCheck className="h-6 w-6 text-primary" />
              </div>
              <p className="font-semibold text-foreground">
                You've been invited
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {data.invitedBy.firstName} invited you to join
              </p>
            </div>

            <div className="space-y-3 rounded-lg border bg-muted/40 p-4">
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Organization</p>
                  <p className="truncate text-sm font-medium text-foreground">
                    {data.tenant.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <UserCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Role</p>
                  <p className="truncate text-sm font-medium text-foreground">
                    {data?.roles?.[0]?.role?.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Expires</p>
                  <p className="truncate text-sm font-medium text-foreground">
                    {formatDistanceToNow(new Date(data.expiresAt), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Invited as {data.email}
            </p>

            <div className="mt-6 flex gap-3">
              <Button
                variant="outline"
                className="flex-1 rounded-lg"
                onClick={handleDecline}
                disabled={isDeclining}
              >
                {isDeclining ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Decline"
                )}
              </Button>
              <Button
                className="flex-1 gap-2 rounded-lg"
                onClick={() => setView("set-password")}
              >
                <CheckCircle2 className="h-4 w-4" />
                Accept invite
              </Button>
            </div>
          </div>
        )}

        {/* Set password — required before the accept mutation actually fires */}
        {view === "set-password" && data && (
          <div>
            <button
              onClick={() => setView("review")}
              className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                <Lock className="h-6 w-6 text-primary" />
              </div>
              <p className="font-semibold text-foreground">
                Create your password
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Set a password to finish joining {data.tenant.name}.
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={handleSubmitPassword} className="space-y-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="At least 8 characters"
                            className="h-10 rounded-lg pl-9 pr-9"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-foreground"
                            tabIndex={-1}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                            <span className="sr-only">
                              {showPassword ? "Hide password" : "Show password"}
                            </span>
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Re-enter your password"
                            className="h-10 rounded-lg pl-9 pr-9"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-foreground"
                            tabIndex={-1}
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                            <span className="sr-only">
                              {showConfirmPassword
                                ? "Hide password"
                                : "Show password"}
                            </span>
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full gap-2 rounded-lg"
                  disabled={isAccepting}
                >
                  {isAccepting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Set password & join
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </div>
        )}

        {/* Declined */}
        {view === "declined" && (
          <div className="flex flex-col items-center py-4 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <XCircle className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="font-semibold text-foreground">Invite declined</p>
            <p className="mt-1 text-sm text-muted-foreground">
              You've declined this invitation. No action is needed.
            </p>
            <Button
              variant="outline"
              className="mt-6 rounded-lg"
              onClick={() => router.push("/")}
            >
              Back to home
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default function InvitePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
          <div className="flex flex-col items-center py-8 text-center">
            <Loader2 className="mb-4 h-8 w-8 animate-spin text-primary" />
            <p className="font-medium text-foreground">Loading invite details…</p>
          </div>
        </div>
      }
    >
      <InviteConfirmation />
    </Suspense>
  );
}
