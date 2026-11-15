import { createPageMetadata } from "@/lib/seo";
import { TrialExpiredView } from "@/components/subscription/trial-expired-view";

export const metadata = createPageMetadata({
  title: "Subscription Renewal & Trial Concluded",
  description:
    "Activate your VitalCore facility subscription to resume full clinical operations.",
  path: "/trial-expired",
  noIndex: true,
});

export default function TrialExpiredPage() {
  return <TrialExpiredView />;
}
