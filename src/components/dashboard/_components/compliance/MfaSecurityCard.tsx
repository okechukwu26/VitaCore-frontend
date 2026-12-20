"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, ShieldCheck, ShieldOff } from "lucide-react";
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
  useDisableMfaMutation,
  useEnableMfaMutation,
  useSetupMfaMutation,
} from "@/hooks/mutation/compliance";

export function MfaSecurityCard() {
  const setupMutation = useSetupMfaMutation();
  const enableMutation = useEnableMfaMutation();
  const disableMutation = useDisableMfaMutation();

  const [setupData, setSetupData] = useState<{
    secret: string;
    otpauthUrl: string;
    backupCodes: string[];
  } | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [showDisable, setShowDisable] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  async function handleCopySecret(secret: string) {
    try {
      await navigator.clipboard.writeText(secret);
      setCopiedSecret(true);
      toast.success("Secret key copied");
      setTimeout(() => setCopiedSecret(false), 2000);
    } catch {
      toast.error("Could not copy secret key");
    }
  }

  function handleStartSetup() {
    setupMutation.mutate(undefined, {
      onSuccess: (data) => setSetupData(data),
    });
  }

  function handleEnable(e: React.FormEvent) {
    e.preventDefault();
    if (!verifyCode.trim()) return;
    enableMutation.mutate(verifyCode.trim(), {
      onSuccess: () => {
        setSetupData(null);
        setVerifyCode("");
      },
    });
  }

  function handleDisable(e: React.FormEvent) {
    e.preventDefault();
    if (!disableCode.trim()) return;
    disableMutation.mutate(disableCode.trim(), {
      onSuccess: () => {
        setShowDisable(false);
        setDisableCode("");
      },
    });
  }

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <KeyRound className="h-4 w-4 text-primary" />
            Two-factor authentication (MFA)
          </CardTitle>
          <CardDescription>
            Protect clinical and patient records with a TOTP authenticator app.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          {!setupData && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleStartSetup}
              disabled={setupMutation.isPending}
              className="gap-1.5"
            >
              <ShieldCheck className="h-4 w-4" />
              {setupMutation.isPending ? "Generating..." : "Configure MFA"}
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowDisable((v) => !v)}
            className="gap-1.5 text-muted-foreground"
          >
            <ShieldOff className="h-4 w-4" />
            Disable
          </Button>
        </div>
      </CardHeader>

      {(setupData || showDisable) && (
        <CardContent className="space-y-4 border-t border-border pt-4">
          {setupData && (
            <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  1. Add secret key to your authenticator app
                </p>
                <p className="text-xs text-muted-foreground">
                  Use Google Authenticator, Authy, or 1Password with this manual
                  setup key:
                </p>
                <div className="mt-1 flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 font-mono text-xs text-foreground break-all">
                  <span>{setupData.secret}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => void handleCopySecret(setupData.secret)}
                    className="h-7 shrink-0 gap-1 px-2 text-xs"
                  >
                    {copiedSecret ? (
                      <>
                        <Check className="size-3.5 text-success" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  2. Save your recovery backup codes
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {setupData.backupCodes.map((code) => (
                    <Badge
                      key={code}
                      variant="secondary"
                      className="font-mono text-xs"
                    >
                      {code}
                    </Badge>
                  ))}
                </div>
              </div>

              <form onSubmit={handleEnable} className="flex flex-wrap items-end gap-3">
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="mfaConfirmCode">
                    3. Enter 6-digit code to activate
                  </Label>
                  <Input
                    id="mfaConfirmCode"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={verifyCode}
                    onChange={(e) =>
                      setVerifyCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="123456"
                    maxLength={6}
                    required
                  />
                </div>
                <Button type="submit" disabled={enableMutation.isPending}>
                  {enableMutation.isPending ? "Activating..." : "Activate MFA"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSetupData(null)}
                >
                  Cancel
                </Button>
              </form>
            </div>
          )}

          {showDisable && (
            <form
              onSubmit={handleDisable}
              className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-muted/30 p-4"
            >
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="mfaDisableCode">
                  Enter current 6-digit or backup code to disable MFA
                </Label>
                <Input
                  id="mfaDisableCode"
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value)}
                  placeholder="123456"
                  required
                />
              </div>
              <Button
                type="submit"
                variant="destructive"
                disabled={disableMutation.isPending}
              >
                {disableMutation.isPending ? "Disabling..." : "Confirm disable"}
              </Button>
            </form>
          )}
        </CardContent>
      )}
    </Card>
  );
}
