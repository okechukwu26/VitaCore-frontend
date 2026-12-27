"use client";
import {
  useState,
  useRef,
  FormEvent,
  KeyboardEvent,
  ClipboardEvent,
} from "react";
import {
  Activity,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { useResetPassword } from "@/hooks";
// TODO: swap for your real navigation + request helpers
// import { resetPassword } from "@/lib/api/auth";

const OTP_LENGTH = 6;

const passwordRules = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "One number", test: (v: string) => /\d/.test(v) },
];

const VitalCoreMark = ({ size = 36 }: { size?: number }) => (
  <div
    className="flex shrink-0 items-center justify-center rounded-lg bg-primary"
    style={{ width: size, height: size }}
  >
    <Activity size={size * 0.55} className="text-white" strokeWidth={2.5} />
  </div>
);

const ResetPassword = () => {
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const { mutate, isPending } = useResetPassword({
    onSuccess() {
      setDone(true);
    },
  });
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const code = otp.join("");
  const codeComplete = code.length === OTP_LENGTH;
  const rulesPassed = passwordRules.every((r) => r.test(password));
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const confirmError =
    touched && confirmPassword && !passwordsMatch
      ? "Passwords don't match"
      : null;

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill("");
    pasted
      .slice(0, OTP_LENGTH)
      .split("")
      .forEach((digit, i) => (next[i] = digit));
    setOtp(next);
    const lastIndex = Math.min(pasted.length, OTP_LENGTH) - 1;
    inputsRef.current[Math.max(lastIndex, 0)]?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!codeComplete || !rulesPassed || !passwordsMatch) return;

    setError(null);
    mutate({
      code,
      password,
    });
    // try {
    //   // await resetPassword({ otp: code, password });
    //   await new Promise((resolve) => setTimeout(resolve, 800)); // placeholder
    //   setDone(true);
    // } catch (err) {
    //   setError("That code didn't work. Check it and try again.");
    // } finally {
    //   setLoading(false);
    // }
  };

  const canSubmit = codeComplete && rulesPassed && passwordsMatch && !isPending;

  return (
    <div className="min-h-screen bg-primary">
      {/* top accent bar */}
      <div className="h-1 w-full bg-primary" />

      {/* header */}
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <a href="/" className="flex items-center gap-2.5">
          <VitalCoreMark size={32} />
          <span className="text-lg font-semibold text-foreground">VitalCore</span>
        </a>
        <a
          href="/"
          className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={15} />
          Back to home
        </a>
      </header>

      {/* card */}
      <main className="flex items-start justify-center px-4 pb-16 pt-12 sm:pt-20">
        <div className="w-full max-w-md rounded-lg border border-border bg-card p-8  sm:p-10">
          {done ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary">
                <CheckCircle2 size={28} className="text-white" />
              </div>
              <h1 className="text-2xl font-semibold text-foreground">
                Password reset
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Your password has been updated. You can now sign in with it.
              </p>

              <a
                href="/login?tab=staff"
                className="mt-8 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground  transition-opacity"
              >
                Back to sign in
              </a>
            </div>
          ) : (
            <>
              <div className="mb-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-primary">
                  <Activity
                    size={26}
                    className="text-white"
                    strokeWidth={2.5}
                  />
                </div>
                <h1 className="text-2xl font-semibold text-foreground">
                  Reset password
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Enter the code we sent you and choose a new password.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                {/* OTP */}
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Verification code
                </label>
                <div className="mb-1 flex justify-between gap-2">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputsRef.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      onPaste={handleOtpPaste}
                      className="h-12 w-12 rounded-lg border border-input bg-card text-center text-base font-semibold text-foreground outline-none transition-colors focus:border-primary"
                      aria-label={`Digit ${i + 1} of verification code`}
                    />
                  ))}
                </div>
                {touched && !codeComplete && (
                  <p className="mb-4 text-xs text-destructive">
                    Enter the full {OTP_LENGTH}-digit code
                  </p>
                )}

                {/* New password */}
                <label
                  htmlFor="password"
                  className="mb-1.5 mt-5 block text-sm font-medium text-foreground"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your new password"
                    className="w-full rounded-lg border border-input bg-card px-4 py-3 pr-10 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-muted-foreground"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {password.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {passwordRules.map((rule) => {
                      const passed = rule.test(password);
                      return (
                        <li
                          key={rule.label}
                          className={`flex items-center gap-1.5 text-xs ${
                            passed ? "text-success" : "text-muted-foreground"
                          }`}
                        >
                          <CheckCircle2
                            size={12}
                            className={passed ? "opacity-100" : "opacity-30"}
                          />
                          {rule.label}
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* Confirm password */}
                <label
                  htmlFor="confirmPassword"
                  className="mb-1.5 mt-5 block text-sm font-medium text-foreground"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={() => setTouched(true)}
                  placeholder="Re-enter your new password"
                  aria-invalid={!!confirmError}
                  className={`w-full rounded-lg border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors ${
                    confirmError
                      ? "border-destructive focus:border-destructive"
                      : "border-input focus:border-primary"
                  }`}
                />
                {confirmError && (
                  <p className="mt-1.5 text-xs text-destructive">{confirmError}</p>
                )}

                {error && (
                  <p className="mt-3 rounded-lg bg-destructive-subtle px-3 py-2 text-xs text-destructive">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground  transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPending && <Loader2 size={16} className="animate-spin" />}
                  {isPending ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default ResetPassword;
