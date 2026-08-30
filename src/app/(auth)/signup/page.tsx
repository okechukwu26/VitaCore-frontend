import { SignupForm } from "@/components/auth/signup-form";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Create organization",
  description:
    "Register a new VitalCore tenant organization and set up your healthcare workspace in minutes.",
  path: "/signup",
  keywords: ["VitalCore signup", "healthcare SaaS registration"],
  noIndex: true,
});

export default function SignupPage() {
  return <SignupForm />;
}
