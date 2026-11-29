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
    className: "bg-success-subtle text-success border-success",
  },
  TRIALING: {
    label: "Trial",
    className: "bg-info-subtle text-info border-info",
  },
  PAST_DUE: {
    label: "Past due",
    className: "bg-warning-subtle text-warning border-warning",
  },
  CANCELED: {
    label: "Canceled",
    className: "bg-destructive-subtle text-destructive border-destructive",
  },
  EXPIRED: {
    label: "Expired",
    className: "bg-destructive-subtle text-destructive border-destructive",
  },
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
    className: "bg-muted text-muted-foreground border-border",
  },
  BASIC: {
    label: "Basic",
    className: "bg-info-subtle text-info border-info",
  },
  PROFESSIONAL: {
    label: "Professional",
    className: "bg-accent text-primary border-primary/30",
  },
  ENTERPRISE: {
    label: "Enterprise",
    className: "bg-warning-subtle text-warning border-warning",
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
