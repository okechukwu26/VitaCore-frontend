"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Fingerprint,
  KeyRound,
  Lock,
  ShieldCheck,
  ShieldOff,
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
  useDisableMfaMutation,
  useEnablePasswordMfaMutation,
  useRegisterPasskeyMutation,
  useRemovePasskeyMutation,
} from "@/hooks/mutation/compliance";
import { useMfaStatusQuery } from "@/hooks/query/compliance";
import { ComplianceApi } from "@/lib/api/compliance";
import {
  registerPasskey,
  supportsPlatformBiometrics,
  supportsWebAuthn,
} from "@/lib/webauthn";

type SelectedOption = "BIOMETRIC" | "PASSKEY" | "PASSWORD" | null;

export function MfaSecurityCard() {
  const { data: status, isLoading } = useMfaStatusQuery(true);
  const enablePasswordMutation = useEnablePasswordMfaMutation();
  const registerPasskeyMutation = useRegisterPasskeyMutation();
  const removePasskeyMutation = useRemovePasskeyMutation();
  const disableMutation = useDisableMfaMutation();

  const [showChoices, setShowChoices] = useState(false);
  const [selected, setSelected] = useState<SelectedOption>(null);
  const [deviceLabel, setDeviceLabel] = useState("");
  const [mfaPassword, setMfaPassword] = useState("");
  const [confirmMfaPassword, setConfirmMfaPassword] = useState("");
  const [registering, setRegistering] = useState(false);

  const [showDisable, setShowDisable] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");
  const [disableCode, setDisableCode] = useState("");

  const [webAuthnSupported, setWebAuthnSupported] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    setWebAuthnSupported(supportsWebAuthn());
    void supportsPlatformBiometrics().then(setBiometricAvailable);
  }, []);

  async function handleRegisterPasskey(mode: "BIOMETRIC" | "PASSKEY") {
    if (!webAuthnSupported) {
      toast.error(
        "Your browser does not support passkeys or fingerprint sign-in. Choose Security Password instead.",
      );
      return;
    }

    setRegistering(true);
    try {
      const options = await ComplianceApi.getPasskeyRegistrationOptions(mode);
      const payload = await registerPasskey(options);
      const label =
        deviceLabel.trim() ||
        (mode === "BIOMETRIC" ? "Device Fingerprint / Face ID" : "Saved Passkey");

      await registerPasskeyMutation.mutateAsync({
        ...payload,
        mode,
        label,
      });
      setDeviceLabel("");
      setSelected(null);
      setShowChoices(false);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Passkey setup was cancelled or failed";
      toast.error(message);
    } finally {
      setRegistering(false);
    }
  }

  function handleSavePassword(e: React.FormEvent) {
    e.preventDefault();
    if (mfaPassword.trim().length < 6) {
      toast.error("Security password must be at least 6 characters");
      return;
    }
    if (mfaPassword !== confirmMfaPassword) {
      toast.error("Passwords do not match");
      return;
    }
    enablePasswordMutation.mutate(mfaPassword.trim(), {
      onSuccess: () => {
        setMfaPassword("");
        setConfirmMfaPassword("");
        setSelected(null);
        setShowChoices(false);
      },
    });
  }

  function handleDisable(e: React.FormEvent) {
    e.preventDefault();
    disableMutation.mutate(
      {
        ...(disablePassword.trim()
          ? { mfaPassword: disablePassword.trim() }
          : {}),
        ...(disableCode.trim() ? { code: disableCode.trim() } : {}),
      },
      {
        onSuccess: () => {
          setShowDisable(false);
          setDisablePassword("");
          setDisableCode("");
        },
      },
    );
  }

  const mfaEnabled = Boolean(status?.mfaEnabled);
  const passkeys = status?.passkeys ?? [];

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Two-factor authentication (MFA)
            {!isLoading && (
              <Badge
                variant="outline"
                className={
                  mfaEnabled
                    ? "bg-success-subtle text-success border-success text-xs"
                    : "bg-muted text-muted-foreground border-border text-xs"
                }
              >
                {mfaEnabled ? "Enabled" : "Not enabled"}
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            Choose how you want to verify your sign-in: device fingerprint,
            saved passkey, or a security password.
          </CardDescription>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={mfaEnabled ? "outline" : "default"}
            onClick={() => {
              setShowChoices((v) => !v);
              setShowDisable(false);
              setSelected(null);
            }}
            className="gap-1.5"
          >
            <ShieldCheck className="h-4 w-4" />
            {mfaEnabled ? "Add / Change Method" : "Enable MFA"}
          </Button>
          {mfaEnabled && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setShowDisable((v) => !v);
                setShowChoices(false);
              }}
              className="gap-1.5 text-muted-foreground"
            >
              <ShieldOff className="h-4 w-4" />
              Disable
            </Button>
          )}
        </div>
      </CardHeader>

      {(mfaEnabled || showChoices || showDisable) && (
        <CardContent className="space-y-4 border-t border-border pt-4">
          {/* Currently active methods */}
          {mfaEnabled && !showChoices && !showDisable && (
            <div className="space-y-3">
              {status?.hasMfaPassword && (
                <div className="flex items-center justify-between rounded-md border border-border bg-muted/20 px-3 py-2.5 text-sm">
                  <div className="flex items-center gap-2.5">
                    <Lock className="h-4 w-4 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">
                        Security Password / PIN
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Active secondary verification password
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-success" />
                </div>
              )}

              {passkeys.map((pk) => (
                <div
                  key={pk.id}
                  className="flex items-center justify-between rounded-md border border-border bg-muted/20 px-3 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    {pk.deviceType === "BIOMETRIC" ? (
                      <Fingerprint className="h-4 w-4 text-primary" />
                    ) : (
                      <KeyRound className="h-4 w-4 text-primary" />
                    )}
                    <div>
                      <p className="font-medium text-foreground">{pk.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {pk.deviceType === "BIOMETRIC"
                          ? "Device Fingerprint / Face ID"
                          : "Saved Passkey"}{" "}
                        • Added {new Date(pk.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove ${pk.label}`}
                    disabled={removePasskeyMutation.isPending}
                    onClick={() => removePasskeyMutation.mutate(pk.id)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Method choice cards */}
          {showChoices && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setSelected("BIOMETRIC")}
                  className={`flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors ${
                    selected === "BIOMETRIC"
                      ? "border-primary bg-accent"
                      : "border-border bg-card hover:bg-muted/40"
                  }`}
                >
                  <Fingerprint className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Device Fingerprint
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Use Touch ID, Face ID, or Windows Hello directly on this
                      device.
                    </p>
                  </div>
                  {!biometricAvailable && (
                    <Badge variant="outline" className="text-[11px]">
                      Not detected on this device
                    </Badge>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSelected("PASSKEY")}
                  className={`flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors ${
                    selected === "PASSKEY"
                      ? "border-primary bg-accent"
                      : "border-border bg-card hover:bg-muted/40"
                  }`}
                >
                  <KeyRound className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Saved Passkey
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Save a passkey in iCloud Keychain, Google Password Manager,
                      or a security key.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelected("PASSWORD")}
                  className={`flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors ${
                    selected === "PASSWORD"
                      ? "border-primary bg-accent"
                      : "border-border bg-card hover:bg-muted/40"
                  }`}
                >
                  <Lock className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Security Password
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Set a separate MFA password or PIN to confirm every login.
                    </p>
                  </div>
                </button>
              </div>

              {(selected === "BIOMETRIC" || selected === "PASSKEY") && (
                <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="passkeyLabel">Device name (optional)</Label>
                    <Input
                      id="passkeyLabel"
                      value={deviceLabel}
                      onChange={(e) => setDeviceLabel(e.target.value)}
                      placeholder={
                        selected === "BIOMETRIC"
                          ? "e.g. MacBook Touch ID"
                          : "e.g. iCloud Passkey"
                      }
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      disabled={registering || registerPasskeyMutation.isPending}
                      onClick={() => void handleRegisterPasskey(selected)}
                      className="gap-1.5"
                    >
                      {selected === "BIOMETRIC" ? (
                        <Fingerprint className="h-4 w-4" />
                      ) : (
                        <KeyRound className="h-4 w-4" />
                      )}
                      {registering
                        ? "Waiting for device..."
                        : selected === "BIOMETRIC"
                          ? "Register Fingerprint / Face ID"
                          : "Save Passkey on Device"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelected(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {selected === "PASSWORD" && (
                <form
                  onSubmit={handleSavePassword}
                  className="space-y-3 rounded-lg border border-border bg-muted/30 p-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="mfaPasswordInput">
                        Security password / PIN
                      </Label>
                      <Input
                        id="mfaPasswordInput"
                        type="password"
                        value={mfaPassword}
                        onChange={(e) => setMfaPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        minLength={6}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="mfaPasswordConfirm">Confirm password</Label>
                      <Input
                        id="mfaPasswordConfirm"
                        type="password"
                        value={confirmMfaPassword}
                        onChange={(e) => setConfirmMfaPassword(e.target.value)}
                        placeholder="Re-enter password"
                        minLength={6}
                        required
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="submit"
                      disabled={enablePasswordMutation.isPending}
                    >
                      {enablePasswordMutation.isPending
                        ? "Saving..."
                        : "Save & Enable MFA"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelected(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Disable form */}
          {showDisable && (
            <form
              onSubmit={handleDisable}
              className="space-y-3 rounded-lg border border-border bg-muted/30 p-4"
            >
              {status?.hasMfaPassword ? (
                <div className="space-y-1.5">
                  <Label htmlFor="mfaDisablePassword">
                    Enter your security password to disable MFA
                  </Label>
                  <Input
                    id="mfaDisablePassword"
                    type="password"
                    value={disablePassword}
                    onChange={(e) => setDisablePassword(e.target.value)}
                    placeholder="Security password"
                    required
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="mfaDisableCode">
                    Enter backup/verification code to disable MFA
                  </Label>
                  <Input
                    id="mfaDisableCode"
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value)}
                    placeholder="Verification code"
                    required
                  />
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={disableMutation.isPending}
                >
                  {disableMutation.isPending ? "Disabling..." : "Confirm Disable"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDisable(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      )}
    </Card>
  );
}
