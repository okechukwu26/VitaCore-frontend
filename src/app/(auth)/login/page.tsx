import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Sign in — VitalCore Healthcare Cloud",
  description:
    "Sign in to your VitalCore organization workspace or patient portal to manage appointments, clinical records, and hospital operations.",
  path: "/login",
  keywords: [
    "VitalCore login",
    "healthcare staff login",
    "patient portal login",
  ],
  noIndex: true,
});

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-96 w-full max-w-md items-center justify-center rounded-2xl border border-border/50 bg-card/60 p-8 backdrop-blur-xl">
          <div className="flex flex-col items-center gap-3">
            <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-xs text-muted-foreground">
              Loading workspace login...
            </p>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
