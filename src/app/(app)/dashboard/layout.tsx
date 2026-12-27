import { AuthGuard, DashboardShell } from "@/components/app/auth-guard";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Dashboard",
  description: "VitalCore organization dashboard.",
  path: "/dashboard",
  keywords: [],
  noIndex: true,
});

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}
