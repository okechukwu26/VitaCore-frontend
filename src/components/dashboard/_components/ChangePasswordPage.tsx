"use client";

import { Suspense, useState } from "react";
import { KeyRound, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useChangePasswordMutation, useChangeUserPassword } from "@/hooks";
import { useAuthStore } from "@/stores/auth-store";

interface PasswordFormState {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

type UserType = "staff" | "patient";

interface ChangePasswordPageProps {
  /** Explicit override. If omitted, falls back to ?type= in the URL, defaulting to "staff". */
  userType?: UserType;
}

const initialForm: PasswordFormState = {
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
};

function getPasswordStrength(password: string): {
  label: string;
  className: string;
  score: number;
} {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: "Weak", className: "bg-destructive-subtle", score };
  if (score === 2 || score === 3)
    return { label: "Moderate", className: "bg-warning-subtle", score };
  return { label: "Strong", className: "bg-success-subtle", score };
}

const ChangePasswordContent = ({ userType }: ChangePasswordPageProps) => {
  const searchParams = useSearchParams();
  const resolvedType: UserType =
    userType ?? (searchParams.get("type") === "patient" ? "patient" : "staff");
  const isPatient = resolvedType === "patient";

  const [form, setForm] = useState<PasswordFormState>(initialForm);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const state = useAuthStore();
  const router = useRouter();

  // Pick the mutation based on resolved type — both hooks are cheap to call,
  // React Query won't fire either until .mutate() is invoked.
  const staffMutation = useChangeUserPassword();
  const patientMutation = useChangePasswordMutation();
  const changePasswordMutation = isPatient ? patientMutation : staffMutation;

  const strength = getPasswordStrength(form.newPassword);

  const errors = {
    oldPassword: !form.oldPassword ? "Current password is required" : "",
    newPassword:
      form.newPassword.length > 0 && form.newPassword.length < 8
        ? "Password must be at least 8 characters"
        : "",
    sameAsOld:
      form.newPassword &&
      form.oldPassword &&
      form.newPassword === form.oldPassword
        ? "New password must be different from the current password"
        : "",
    confirmPassword:
      form.confirmPassword && form.confirmPassword !== form.newPassword
        ? "Passwords do not match"
        : "",
  };

  const isComplete =
    !!form.oldPassword &&
    !!form.newPassword &&
    !!form.confirmPassword &&
    form.newPassword.length >= 8 &&
    form.newPassword === form.confirmPassword &&
    form.newPassword !== form.oldPassword;

  function handleChange(field: keyof PasswordFormState) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isComplete) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    if (userType === "staff") {
      staffMutation.mutate(
        {
          oldPassword: form.oldPassword,
          newPassword: form.newPassword,
        },
        {
          onSuccess: () => {
            toast.success("Password changed successfully");
            setForm(initialForm);
            state.updateUser();
            router.push("/login?tab=staff");
          },
        },
      );
    } else {
      changePasswordMutation.mutate(
        {
          oldPassword: form.oldPassword,
          newPassword: form.newPassword,
        },
        {
          onSuccess: () => {
            toast.success("Password changed successfully");
            setForm(initialForm);

            // TODO: swap in your actual staff-side store action if the name differs
            state.updatePatientAccount();
            router.push("/login?tab=patient");
          },
          onError: (err: any) => {
            toast.error(
              err?.response?.data?.message ?? "Failed to change password",
            );
          },
        },
      );
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4">
      <Card className="w-full max-w-md border-border bg-card">
        <CardHeader className="space-y-1">
          <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary mb-2">
            <KeyRound className="size-5" />
          </div>
          <CardTitle className="text-xl font-bold">
            {isPatient ? "Change Patient Portal Password" : "Change Password"}
          </CardTitle>
          <CardDescription>
            Enter your current password and choose a new one to secure your
            account.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label>Current Password *</Label>
              <div className="relative">
                <Input
                  type={showOld ? "text" : "password"}
                  placeholder="Enter current password"
                  value={form.oldPassword}
                  onChange={handleChange("oldPassword")}
                  className="pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowOld((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showOld ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {errors.oldPassword && form.oldPassword === "" && (
                <p className="text-xs text-muted-foreground">
                  Required to confirm your identity
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>New Password *</Label>
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  placeholder="Enter new password"
                  value={form.newPassword}
                  onChange={handleChange("newPassword")}
                  className="pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showNew ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>

              {form.newPassword && (
                <div className="space-y-1">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full ${
                          i < strength.score ? strength.className : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Strength:{" "}
                    <span className="font-medium">{strength.label}</span>
                  </p>
                </div>
              )}

              {errors.newPassword && (
                <p className="text-xs text-destructive">{errors.newPassword}</p>
              )}
              {errors.sameAsOld && (
                <p className="text-xs text-destructive">{errors.sameAsOld}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Confirm New Password *</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter new password"
                  value={form.confirmPassword}
                  onChange={handleChange("confirmPassword")}
                  className="pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showConfirm ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-destructive">
                  {errors.confirmPassword}
                </p>
              )}
              {form.confirmPassword && !errors.confirmPassword && (
                <p className="text-xs text-success flex items-center gap-1">
                  <ShieldCheck className="size-3" />
                  Passwords match
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={changePasswordMutation.isPending}
              disabled={!isComplete}
            >
              {changePasswordMutation.isPending
                ? "Updating..."
                : "Update Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default function ChangePasswordPage(props: ChangePasswordPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center p-4" />
      }
    >
      <ChangePasswordContent {...props} />
    </Suspense>
  );
}
