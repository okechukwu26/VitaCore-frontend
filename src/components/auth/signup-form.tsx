"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  AlertTriangle,
  Building2,
  Lock,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";

import {
  detectUserLocation,
  hasActivePriceForCurrency,
  UserLocation,
} from "@/lib/geo";
import { signupSchema, type SignupFormValues } from "@/lib/validations/auth";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { usePlansQuery } from "@/hooks/query";
import { useLoginUserMutation, useSignupTenantMutation } from "@/hooks/mutation";

export function SignupForm() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  // TanStack Query & Mutation Hooks
  const { data: plans = [] } = usePlansQuery();
  const signupMutation = useSignupTenantMutation();
  const loginMutation = useLoginUserMutation();

  const [location, setLocation] = useState<UserLocation>({
    countryCode: "NG",
    countryName: "Nigeria",
    currency: "NGN",
    currencySymbol: "₦",
    isSupported: true,
  });
  const [isLocationSupported, setIsLocationSupported] = useState(true);

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      tenantName: "",
      ownerFirstName: "",
      ownerLastName: "",
      ownerEmail: "",
      ownerPassword: "",
    },
  });

  useEffect(() => {
    async function checkBrowserLocation() {
      try {
        const loc = await detectUserLocation();
        setLocation(loc);

        const supported =
          loc.isSupported &&
          Boolean(loc.currency) &&
          hasActivePriceForCurrency(plans, loc.currency);

        setIsLocationSupported(supported);
      } catch {
        setIsLocationSupported(true);
      }
    }
    checkBrowserLocation();
  }, [plans]);

  async function onSubmit(values: SignupFormValues) {
    if (!isLocationSupported) {
      toast.error(
        `Registration is not currently available for ${location.countryName}.`
      );
      return;
    }

    const browserTimezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    signupMutation.mutate(
      {
        ...values,
        currency: location.currency || "USD",
        country: location.countryName,
        timezone: browserTimezone,
      },
      {
        onSuccess: (result) => {
          toast.success(`${result.tenant.name} was created successfully.`);

          loginMutation.mutate(
            {
              tenantId: result.tenant.id,
              email: values.ownerEmail,
              password: values.ownerPassword,
            },
            {
              onSuccess: () => {
                router.push("/dashboard");
              },
            }
          );
        },
      }
    );
  }

  const isSubmitting = signupMutation.isPending || loginMutation.isPending;

  return (
    <Card className="w-full max-w-lg border-border/80 bg-card/80 shadow-2xl backdrop-blur-xl rounded-2xl glow-cyan">
      <CardHeader className="text-center pb-2">
        <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 text-white shadow-md">
          <Building2 className="size-5" />
        </div>
        <CardTitle className="text-2xl font-extrabold tracking-tight">Create your organization</CardTitle>
        <CardDescription className="text-xs">
          Register a new tenant workspace and launch your clinical operating system.
        </CardDescription>

        {/* Browser Detected Location Badge (Locked to user's browser location) */}
        <div className="mt-3 flex items-center justify-center text-xs">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/60 px-3 py-1 font-semibold text-muted-foreground shadow-xs">
            <MapPin className="size-3.5 text-primary" />
            <span>Region:</span>
            <span className="font-bold text-foreground">
              {location.countryName} {location.currency ? `(${location.currencySymbol} ${location.currency})` : "(No Pricing)"}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {/* Unsupported Region Blocker Banner */}
        {!isLocationSupported && (
          <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-left">
            <div className="flex items-start gap-3">
              <AlertTriangle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  No pricing available for {location.countryName}
                </p>
                <p className="text-xs text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
                  VitalCore does not currently support automated organization registrations or localized billing for your country. Self-service signup is not available in your region.
                </p>
                <div className="pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-amber-500/40 bg-amber-500/20 text-amber-950 dark:text-amber-100 hover:bg-amber-500/30 text-xs font-semibold"
                    asChild
                  >
                    <Link href="mailto:sales@vitalcore.health?subject=Inquiry%20from%20Unsupported%20Region">
                      <Mail className="size-3.5 mr-1.5" />
                      <span>Contact Enterprise Sales</span>
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-1.5">
            <Label htmlFor="tenantName">Organization / Clinic Name</Label>
            <Input
              id="tenantName"
              placeholder="e.g. Cedar Crest Hospital"
              disabled={!isLocationSupported || isSubmitting}
              aria-invalid={Boolean(form.formState.errors.tenantName)}
              {...form.register("tenantName")}
            />
            {form.formState.errors.tenantName && (
              <p className="text-xs text-destructive">
                {form.formState.errors.tenantName.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ownerFirstName">First name</Label>
              <Input
                id="ownerFirstName"
                autoComplete="given-name"
                placeholder="First name"
                disabled={!isLocationSupported || isSubmitting}
                aria-invalid={Boolean(form.formState.errors.ownerFirstName)}
                {...form.register("ownerFirstName")}
              />
              {form.formState.errors.ownerFirstName && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.ownerFirstName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ownerLastName">Last name</Label>
              <Input
                id="ownerLastName"
                autoComplete="family-name"
                placeholder="Last name"
                disabled={!isLocationSupported || isSubmitting}
                aria-invalid={Boolean(form.formState.errors.ownerLastName)}
                {...form.register("ownerLastName")}
              />
              {form.formState.errors.ownerLastName && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.ownerLastName.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ownerEmail">Owner Work Email</Label>
            <Input
              id="ownerEmail"
              type="email"
              autoComplete="email"
              placeholder="admin@clinic.com"
              disabled={!isLocationSupported || isSubmitting}
              aria-invalid={Boolean(form.formState.errors.ownerEmail)}
              {...form.register("ownerEmail")}
            />
            {form.formState.errors.ownerEmail && (
              <p className="text-xs text-destructive">
                {form.formState.errors.ownerEmail.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ownerPassword">Password</Label>
            <PasswordInput
              id="ownerPassword"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              disabled={!isLocationSupported || isSubmitting}
              aria-invalid={Boolean(form.formState.errors.ownerPassword)}
              {...form.register("ownerPassword")}
            />
            {form.formState.errors.ownerPassword ? (
              <p className="text-xs text-destructive">
                {form.formState.errors.ownerPassword.message}
              </p>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Must include uppercase, lowercase, and a number.
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full h-10 rounded-xl bg-gradient-to-r from-sky-600 via-teal-600 to-emerald-600 text-white font-semibold shadow-md hover:shadow-lg mt-2"
            disabled={!isLocationSupported || isSubmitting}
          >
            {isSubmitting
              ? "Creating workspace..."
              : !isLocationSupported
                ? `Registration Unavailable in ${location.countryName}`
                : "Create Organization & Launch"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
