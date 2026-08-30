interface BadgeStyle {
  label: string;
  className: string;
}

export enum SubscriptionStatus {
  ACTIVE = "ACTIVE",
  TRIALING = "TRIALING",
  PAST_DUE = "PAST_DUE",
  CANCELED = "CANCELED",
  EXPIRED = "EXPIRED",
}
export enum PlanTier {
  STANDARD = "STANDARD",
  BASIC = "BASIC",
  PROFESSIONAL = "PROFESSIONAL",
  ENTERPRISE = "ENTERPRISE",
}

const STATUS_STYLES: Partial<Record<SubscriptionStatus, BadgeStyle>> = {
  ACTIVE: {
    label: "Active",
    className:
      "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
  },
  TRIALING: {
    label: "Trial",
    className: "bg-sky-500/10 text-sky-600 border-sky-500/30 dark:text-sky-400",
  },
  PAST_DUE: {
    label: "Past Due",
    className:
      "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
  },

  CANCELED: {
    label: "Canceled",
    className:
      "bg-rose-500/10 text-rose-600 border-rose-500/30 dark:text-rose-400",
  },
  EXPIRED: {
    label: "Expired",
    className:
      "bg-rose-500/10 text-rose-600 border-rose-500/30 dark:text-rose-400",
  },
  // PAUSED: {
  //   label: "Paused",
  //   className: "bg-slate-500/10 text-slate-600 border-slate-500/30 dark:text-slate-400",
  // },
};

const FALLBACK_STATUS_STYLE: BadgeStyle = {
  label: "Unknown",
  className: "bg-muted text-muted-foreground border-border",
};

export function getStatusBadgeStyle(
  status: SubscriptionStatus | undefined | null,
): BadgeStyle {
  if (!status) return FALLBACK_STATUS_STYLE;
  return STATUS_STYLES[status] ?? { ...FALLBACK_STATUS_STYLE, label: status };
}

const TIER_STYLES: Partial<Record<PlanTier, BadgeStyle>> = {
  STANDARD: {
    label: "Standard",
    className:
      "bg-slate-500/10 text-slate-600 border-slate-500/30 dark:text-slate-400",
  },
  BASIC: {
    label: "Basic",
    className: "bg-sky-500/10 text-sky-600 border-sky-500/30 dark:text-sky-400",
  },
  PROFESSIONAL: {
    label: "Professional",
    className:
      "bg-violet-500/10 text-violet-600 border-violet-500/30 dark:text-violet-400",
  },
  ENTERPRISE: {
    label: "Enterprise",
    className:
      "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
  },
};

const FALLBACK_TIER_STYLE: BadgeStyle = {
  label: "Unknown",
  className: "bg-muted text-muted-foreground border-border",
};

export function getTierBadgeStyle(tier: PlanTier): BadgeStyle {
  if (!tier) return FALLBACK_TIER_STYLE;
  return TIER_STYLES[tier] ?? { ...FALLBACK_TIER_STYLE, label: tier };
}
