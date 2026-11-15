export interface SubscriptionSnapshot {
  id?: string;
  planCode?: string;
  status?: string | null;
  trialEndsAt?: string | Date | null;
  gracePeriodEndsAt?: string | Date | null;
  currentPeriodEnd?: string | Date | null;
  currentPeriodEndsAt?: string | Date | null;
}

/**
 * Returns true if the subscription or tenant trial has expired or access is cut off.
 */
export function isTrialExpired(
  subscription?: SubscriptionSnapshot | null,
): boolean {
  console.log(subscription);
  if (!subscription) return false;
  const now = Date.now();

  // If status is trialing, check if trial end date has passed
  if (subscription.status === "TRIALING" && subscription.trialEndsAt) {
    const end = new Date(subscription.trialEndsAt).getTime();
    if (!isNaN(end) && end <= now) {
      return true;
    }
  }

  // Deactivated or cancelled accounts
  if (
    subscription.status === "DEACTIVATED" ||
    subscription.status === "CANCELED"
  ) {
    return true;
  }

  // Past due and grace period has passed
  if (subscription.status === "PAST_DUE" && subscription.gracePeriodEndsAt) {
    const graceEnd = new Date(subscription.gracePeriodEndsAt).getTime();
    if (!isNaN(graceEnd) && graceEnd <= now) {
      return true;
    }
  }

  return false;
}

/**
 * Calculates remaining days or negative days (elapsed) for trial.
 */
export function getTrialDaysRemaining(
  trialEndsAt?: string | Date | null,
): number {
  if (!trialEndsAt) return 0;
  const end = new Date(trialEndsAt).getTime();
  if (isNaN(end)) return 0;
  const diffMs = end - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Formats a trial end date in friendly locale format.
 */
export function formatTrialDate(date?: string | Date | null): string {
  if (!date) return "Recently";
  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) return "Recently";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
