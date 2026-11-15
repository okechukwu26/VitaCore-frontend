import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Sign in — VitalCore",
  description:
    "Sign in to your VitalCore organization workspace or patient portal.",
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
        <div
          className="flex h-80 w-full max-w-md items-center justify-center rounded-lg border bg-card p-8"
          role="status"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>Loading sign in…</span>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}