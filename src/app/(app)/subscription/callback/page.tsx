"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth-store";
import { useVerifyPaymentMutation } from "@/hooks/mutation/payment";
import { useGetCurrentSubscription } from "@/hooks/query/subscription";
import type { VerifyPaymentResult } from "@/lib/api/payment";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const referenceParam =
    searchParams.get("reference") ||
    searchParams.get("trxref") ||
    searchParams.get("tx_ref") ||
    "";

  const tenant = useAuthStore((state) => state.tenant);
  const user = useAuthStore((state) => state.user);
  const updateTenantSubscription = useAuthStore(
    (state) => state.updateTenantSubscription,
  );

  const [status, setStatus] = useState<
    "verifying" | "success" | "pending" | "failed" | "idle"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [verifiedData, setVerifiedData] = useState<VerifyPaymentResult | null>(
    null,
  );
  const [countdown, setCountdown] = useState<number>(3);

  const verifyMutation = useVerifyPaymentMutation();
  const verifyAttempted = useRef(false);

  const { refetch: refetchCurrentSub } = useGetCurrentSubscription({
    enabled: false,
  });

  const performVerification = (ref: string) => {
    setStatus("verifying");
    setErrorMessage("");

    verifyMutation.mutate(ref, {
      onSuccess: async (data) => {
        setVerifiedData(data);
        if (data.status === "success") {
          setStatus("success");

          // Sync fresh subscription to auth store
          if (data.subscription) {
            updateTenantSubscription(data.subscription);
          } else {
            // If subscription not in payload, refetch from API
            const freshSub = await refetchCurrentSub();
            if (freshSub.data) {
              updateTenantSubscription(freshSub.data);
            }
          }

          // Invalidate active queries so dashboard and shells render updated state
          await queryClient.invalidateQueries({
            queryKey: ["subscription-current"],
          });
          await queryClient.invalidateQueries({
            queryKey: ["subscription-event"],
          });

          toast.success("Workspace subscription activated successfully!");
        } else if (data.status === "pending") {
          setStatus("pending");
        } else {
          setStatus("failed");
          setErrorMessage(
            data.message ||
              "Your payment could not be confirmed by the payment gateway.",
          );
        }
      },
      onError: (err: any) => {
        setStatus("failed");
        const msg =
          err.response?.data?.message ||
          err.message ||
          "Payment verification failed. Please try again or contact support.";
        setErrorMessage(msg);
      },
    });
  };

  useEffect(() => {
    if (!referenceParam) {
      setStatus("failed");
      setErrorMessage(
        "No payment reference was received from the payment gateway.",
      );
      return;
    }

    if (!verifyAttempted.current) {
      verifyAttempted.current = true;
      performVerification(referenceParam);
    }
  }, [referenceParam]);

  // Countdown auto-redirect to dashboard when payment is verified
  useEffect(() => {
    if (status !== "success") return;

    if (countdown <= 0) {
      router.replace("/dashboard");
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [status, countdown, router]);

  const rawSub = tenant?.currentSubscription as any;
  const planName =
    verifiedData?.subscription?.plan?.name ||
    rawSub?.plan?.name ||
    rawSub?.planCode ||
    "Professional";
  const planTier =
    verifiedData?.subscription?.plan?.tier ||
    rawSub?.plan?.tier ||
    "STANDARD";
  const interval =
    verifiedData?.subscription?.planPrice?.interval ||
    rawSub?.planPrice?.interval ||
    "MONTH";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Logo / Header Branding */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-lg bg-primary text-primary-foreground mb-3">
            <Activity className="size-6" />
          </div>
          <span className="font-semibold text-lg text-foreground tracking-tight">
            {tenant?.name || "VitalCore Medical Center"}
          </span>
          <p className="text-xs text-muted-foreground mt-0.5">
            Clinical management suite
          </p>
        </div>

        {/* Verification in Progress */}
        {status === "verifying" && (
          <Card className="rounded-lg border-border bg-card shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300">
            <CardHeader className="text-center pb-4 pt-8">
              <div className="mx-auto flex size-16 items-center justify-center rounded-lg bg-accent text-primary mb-4 border border-primary">
                <RefreshCw className="size-8 animate-spin" />
              </div>
              <CardTitle className="text-xl sm:text-2xl font-semibold tracking-tight">
                Verifying Payment Status
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm text-muted-foreground mt-1.5">
                Connecting to payment provider to confirm transaction...
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 px-6 pb-8">
              <div className="rounded-lg border border-border bg-muted p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Transaction Reference</span>
                  <span className="font-mono font-bold text-foreground truncate max-w-[200px]">
                    {referenceParam}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Facility</span>
                  <span className="font-semibold text-foreground">
                    {tenant?.name || "VitalCore"}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="size-2 rounded-full bg-primary animate-ping" />
                  <span>Checking cryptographic signature</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="size-2 rounded-full bg-accent" />
                  <span>Unlocking clinical practice records</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Success & Celebration State */}
        {status === "success" && (
          <Card className="rounded-lg border-success bg-card shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-400">
            <div className="h-2 bg-primary" />
            <CardHeader className="text-center pb-4 pt-8">
              <div className="mx-auto flex size-16 items-center justify-center rounded-lg bg-success-subtle text-success dark:text-success mb-4 border border-success">
                <CheckCircle2 className="size-8" />
              </div>

              <div className="inline-flex items-center gap-1.5 self-center rounded-md border border-success bg-success-subtle px-3 py-1 text-xs font-medium text-success mb-2">
                <CheckCircle2 className="size-3" />
                <span>Subscription activated</span>
              </div>

              <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">
                Payment Confirmed!
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm text-muted-foreground mt-1">
                Your workspace is active and all clinical team features are restored.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 px-6 pb-6">
              {/* Summary Box */}
              <div className="rounded-lg border border-border bg-muted p-5 space-y-3">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-muted-foreground">Plan Tier</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{planName}</span>
                    <Badge
                      variant="outline"
                      className="bg-accent text-primary border-primary text-xs font-bold py-0"
                    >
                      {planTier}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-muted-foreground">Billing Cycle</span>
                  <span className="font-semibold text-foreground">
                    {interval === "MONTH" ? "Monthly" : "Annual"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-bold text-success dark:text-success flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-success" />
                    Active
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-info-subtle p-3.5 flex items-center gap-3 text-xs text-info">
                <ShieldCheck className="size-5 shrink-0 text-info" />
                <p>
                  Automatic redirect in{" "}
                  <span className="font-semibold text-foreground">{countdown}s</span>
                  . Your staff can now resume scheduling, encounters, and inventory management.
                </p>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-2 px-6 pb-8 pt-0">
              <Button
                size="lg"
                onClick={() => router.replace("/dashboard")}
                className="w-full h-12 rounded-lg text-sm font-semibold"
              >
                <span>Go to dashboard</span>
                <ArrowRight className="size-4 ml-2" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {/* Pending Provider Confirmation */}
        {status === "pending" && (
          <Card className="rounded-lg border-warning bg-card shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300">
            <CardHeader className="text-center pb-4 pt-8">
              <div className="mx-auto flex size-16 items-center justify-center rounded-lg bg-warning-subtle text-warning dark:text-warning mb-4 border border-warning">
                <RefreshCw className="size-8" />
              </div>
              <CardTitle className="text-xl font-semibold tracking-tight">
                Processing With Payment Provider
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm text-muted-foreground mt-1">
                The payment provider is currently completing the transaction. This usually takes just a few seconds.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 px-6 pb-6 text-center">
              <div className="rounded-lg border border-border bg-muted p-4 text-xs text-muted-foreground">
                Reference: <span className="font-mono font-bold text-foreground">{referenceParam}</span>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col sm:flex-row gap-3 px-6 pb-8 pt-0">
              <Button
                variant="outline"
                onClick={() => router.replace("/trial-expired")}
                className="w-full sm:w-1/2 rounded-lg text-xs font-semibold"
              >
                Back to Billing
              </Button>
              <Button
                onClick={() => performVerification(referenceParam)}
                disabled={verifyMutation.isPending}
                className="w-full sm:w-1/2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground"
              >
                {verifyMutation.isPending ? (
                  <>
                    <RefreshCw className="size-3.5 mr-1.5 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    <RefreshCw className="size-3.5 mr-1.5" />
                    Check Again
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        )}

        {/* Failed Verification State */}
        {status === "failed" && (
          <Card className="rounded-lg border-destructive bg-card shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300">
            <CardHeader className="text-center pb-4 pt-8">
              <div className="mx-auto flex size-16 items-center justify-center rounded-lg bg-destructive-subtle text-destructive dark:text-destructive mb-4 border border-destructive">
                <AlertCircle className="size-8" />
              </div>
              <CardTitle className="text-xl font-semibold tracking-tight text-foreground">
                Payment Verification Unsuccessful
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm text-muted-foreground mt-1">
                {errorMessage ||
                  "We could not confirm your payment. If you were debited, your subscription will be activated automatically once the provider confirms the webhook."}
              </CardDescription>
            </CardHeader>

            <CardContent className="px-6 pb-6">
              {referenceParam && (
                <div className="rounded-lg border border-border bg-muted p-3 text-center text-xs text-muted-foreground font-mono">
                  Ref: {referenceParam}
                </div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col sm:flex-row gap-3 px-6 pb-8 pt-0">
              <Button
                variant="outline"
                onClick={() => router.replace("/trial-expired")}
                className="w-full sm:w-1/2 rounded-lg text-xs font-semibold"
              >
                Return to Plans
              </Button>
              <Button
                onClick={() => performVerification(referenceParam)}
                disabled={verifyMutation.isPending || !referenceParam}
                className="w-full sm:w-1/2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground"
              >
                {verifyMutation.isPending ? (
                  <>
                    <RefreshCw className="size-3.5 mr-1.5 animate-spin" />
                    Retrying...
                  </>
                ) : (
                  "Retry Verification"
                )}
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function SubscriptionCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          <div className="flex flex-col items-center gap-3">
            <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-xs">Connecting to VitalCore billing...</p>
          </div>
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
