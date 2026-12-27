import { AuthGuard, DashboardShell } from "@/components/app/auth-guard";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Feedback & Support Portal",
  description: "Submit issues, complaints, and improvement requests.",
  path: "/portal/feedback",
  keywords: [],
  noIndex: true,
});

export default function FeedbackPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}
