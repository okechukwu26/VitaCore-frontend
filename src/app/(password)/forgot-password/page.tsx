"use client";
import { useState, FormEvent } from "react";
import { Mail, ArrowLeft, Loader2, CheckCircle2, Activity } from "lucide-react";
import { useForgetPassword } from "@/hooks";
import { useRouter } from "next/navigation";

// TODO: swap for your real navigation + request helpers
// import Link from "next/link";
// import { requestPasswordReset } from "@/lib/api/auth";
const VitalCoreMark = ({ size = 36 }: { size?: number }) => (
  <div
    className="flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500"
    style={{ width: size, height: size }}
  >
    <Activity size={size * 0.55} className="text-white" strokeWidth={2.5} />
  </div>
);

const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const ForgotPassword = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const { mutate, isPending } = useForgetPassword({
    onSuccess() {
      router.push("/reset-password");
    },
  });

  const emailError =
    touched && !isValidEmail(email) ? "Enter a valid email address" : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValidEmail(email)) return;

    setError(null);
    mutate({ email });
    // try {
    //   // await requestPasswordReset({ email });
    //   await new Promise((resolve) => setTimeout(resolve, 800)); // placeholder
    //   setSent(true);
    // } catch (err) {
    //   setError("We couldn't send that reset code. Please try again.");
    // } finally {
    //   setLoading(false);
    // }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-emerald-50">
      {/* top accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-purple-600" />

      {/* header */}
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <a href="/" className="flex items-center gap-2.5">
          <VitalCoreMark size={32} />
          <span className="text-lg font-bold text-gray-900">VitalCore</span>
        </a>
        <a
          href="/"
          className="flex items-center gap-1.5 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
        >
          <ArrowLeft size={15} />
          Back to home
        </a>
      </header>

      {/* card */}
      <main className="flex items-start justify-center px-4 pb-16 pt-12 sm:pt-20">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-xl shadow-blue-900/5 sm:p-10">
          {sent ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-emerald-500">
                <CheckCircle2 size={28} className="text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                Check your inbox
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                We sent a one-time code to{" "}
                <span className="font-medium text-gray-700">{email}</span>. It
                expires shortly, so use it soon.
              </p>

              <a
                href="/reset-password"
                className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition-opacity hover:opacity-90"
              >
                Enter code
              </a>

              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-4 text-sm font-medium text-gray-500 transition-colors hover:text-gray-700"
              >
                Use a different email
              </button>
            </div>
          ) : (
            <>
              <div className="mb-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-emerald-500">
                  <Activity
                    size={26}
                    className="text-white"
                    strokeWidth={2.5}
                  />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Forgot password?
                </h1>
                <p className="mt-2 text-sm text-gray-500">
                  Enter the email linked to your VitalCore account and we'll
                  send you a code to reset it.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Work Email
                </label>
                <input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched(true)}
                  placeholder="doctor@hospital.com"
                  aria-invalid={!!emailError}
                  aria-describedby={emailError ? "email-error" : undefined}
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 outline-none transition-colors ${
                    emailError
                      ? "border-red-300 focus:border-red-400"
                      : "border-gray-200 focus:border-emerald-400"
                  }`}
                />
                {emailError && (
                  <p id="email-error" className="mt-1.5 text-xs text-red-500">
                    {emailError}
                  </p>
                )}

                {error && (
                  <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isPending}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPending && <Loader2 size={16} className="animate-spin" />}
                  {isPending ? "Sending code..." : "Send reset code"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-500">
                Remembered it?{" "}
                <a
                  href="/login?tab=staff"
                  className="font-semibold text-blue-600 hover:text-blue-700"
                >
                  Back to sign in
                </a>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default ForgotPassword;
