"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Ambulance,
  ArrowLeftRight,
  Award,
  BedDouble,
  Boxes,
  Building2,
  Calendar,
  CalendarCheck,
  CalendarDays,
  CalendarOff,
  ChevronDown,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  Microscope,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  Radio,
  Scissors,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Stethoscope,
  Truck,
  UserCog,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useTenantSettingsQuery } from "@/hooks/query/operations";
import { TenantLogo } from "@/components/shared/tenant-logo";

export type SidebarTabKey =
  | "overview"
  | "patients"
  | "patient-portal"
  | "patient-transfers"
  | "appointments"
  | "my-appointments"
  | "queue"
  | "consultations"
  | "triage"
  | "admissions"
  | "wards-beds"
  | "nursing"
  | "pharmacy"
  | "inventory"
  | "procurement"
  | "assets"
  | "laboratory"
  | "radiology"
  | "theatre"
  | "blood-bank"
  | "billing"
  | "insurance-hmo"
  | "payroll"
  | "staff-directory"
  | "my-credentials"
  | "my-calendar"
  | "facility-calendar"
  | "leave-requests"
  | "shift-swaps"
  | "rota-shifts"
  | "attendance-leave"
  | "my-attendance"
  | "attendance"
  | "my-eod"
  | "eod"
  | "my-timesheets"
  | "timesheets"
  | "organization"
  | "roles"
  | "users"
  | "audit-log"
  | "compliance"
  | "settings";

export interface NavItemConfig {
  key: SidebarTabKey;
  label: string;
  icon: any;
  requiredPermissions: string[];
  /** Must come from real data (e.g. a count query). Never hardcode. */
  badge?: string;
}

export interface NavCategoryConfig {
  category: string;
  icon: any;
  items: NavItemConfig[];
}

const NAVIGATION_CATEGORIES: NavCategoryConfig[] = [
  {
    category: "Overview",
    icon: LayoutDashboard,
    items: [
      {
        key: "overview",
        label: "Dashboard",
        icon: LayoutDashboard,
        requiredPermissions: [],
      },
    ],
  },
  {
    category: "Patients",
    icon: Users,
    items: [
      {
        key: "patients",
        label: "Patient registry & EMR",
        icon: Users,
        requiredPermissions: ["patient:read"],
      },
      {
        key: "patient-portal",
        label: "Patient portal access",
        icon: Radio,
        requiredPermissions: ["patient-portal:read"],
      },
      {
        key: "patient-transfers",
        label: "Inter-facility transfers",
        icon: Truck,
        requiredPermissions: ["patient-transfer:read"],
      },
    ],
  },
  {
    category: "Front desk",
    icon: CalendarCheck,
    items: [
      {
        key: "appointments",
        label: "General appointments",
        icon: CalendarCheck,
        requiredPermissions: ["appointment:read"],
      },
      {
        key: "my-appointments",
        label: "My appointments",
        icon: Stethoscope,
        requiredPermissions: ["appointment:read"],
      },
      {
        key: "queue",
        label: "Queue management",
        icon: Ambulance,
        requiredPermissions: ["queue:read"],
      },
    ],
  },
  {
    category: "Clinical care",
    icon: Stethoscope,
    items: [
      {
        key: "consultations",
        label: "Consultations & encounters",
        icon: Stethoscope,
        requiredPermissions: ["encounter:read"],
      },
      {
        key: "triage",
        label: "Triage & vitals",
        icon: Activity,
        requiredPermissions: ["vital:read"],
      },
      {
        key: "admissions",
        label: "Admissions",
        icon: ClipboardList,
        requiredPermissions: ["admission:read"],
      },
      {
        key: "wards-beds",
        label: "Wards & bed management",
        icon: BedDouble,
        requiredPermissions: ["bed:read", "ward:read"],
      },
      {
        key: "nursing",
        label: "Nursing & care plans",
        icon: HeartPulse,
        requiredPermissions: ["nursing:read", "care-plan:read"],
      },
    ],
  },
  {
    category: "Diagnostics",
    icon: FlaskConical,
    items: [
      {
        key: "laboratory",
        label: "Laboratory",
        icon: FlaskConical,
        requiredPermissions: ["lab:read"],
      },
      {
        key: "radiology",
        label: "Radiology & imaging",
        icon: Microscope,
        requiredPermissions: ["radiology:read"],
      },
      {
        key: "theatre",
        label: "Theatre & surgery",
        icon: Scissors,
        requiredPermissions: ["theatre:read"],
      },
      {
        key: "blood-bank",
        label: "Blood bank",
        icon: HeartPulse,
        requiredPermissions: ["blood-bank:read"],
      },
    ],
  },
  {
    category: "Pharmacy & supply",
    icon: Pill,
    items: [
      {
        key: "pharmacy",
        label: "Pharmacy & dispensing",
        icon: Pill,
        requiredPermissions: ["pharmacy:read"],
      },
      {
        key: "inventory",
        label: "Inventory & supplies",
        icon: Boxes,
        requiredPermissions: ["inventory:read"],
      },
      {
        key: "procurement",
        label: "Procurement & purchase orders",
        icon: ShoppingCart,
        requiredPermissions: ["procurement:read"],
      },
      {
        key: "assets",
        label: "Assets & maintenance",
        icon: Wrench,
        requiredPermissions: ["asset:read", "maintenance:read"],
      },
    ],
  },
  {
    category: "Finance",
    icon: CreditCard,
    items: [
      {
        key: "billing",
        label: "Billing & receipts",
        icon: CreditCard,
        requiredPermissions: ["finance:invoice:read"],
      },
      {
        key: "payroll",
        label: "Payroll",
        icon: Wallet,
        requiredPermissions: ["payroll:read"],
      },
    ],
  },
  {
    category: "Staff & HR",
    icon: UserCog,
    items: [
      {
        key: "staff-directory",
        label: "Staff directory",
        icon: UserCog,
        requiredPermissions: [
          "org:staff:read",
          "staff-profile:read",
          "staff-profile:update",
          "staff-assignment:read",
          "staff-assignment:create",
          "staff-assignment:update",
          "staff-credential:approve",
        ],
      },
      {
        key: "my-credentials",
        label: "My profile & credentials",
        icon: Award,
        requiredPermissions: [],
      },
      {
        key: "my-calendar",
        label: "My calendar",
        icon: Calendar,
        requiredPermissions: ["attendance:read", "shift:read"],
      },
      {
        key: "facility-calendar",
        label: "Facility calendar",
        icon: CalendarDays,
        requiredPermissions: ["rota:read", "shift:read"],
      },
      {
        key: "leave-requests",
        label: "Leave requests",
        icon: CalendarOff,
        requiredPermissions: ["attendance:read"],
      },
      {
        key: "shift-swaps",
        label: "Shift swaps",
        icon: ArrowLeftRight,
        requiredPermissions: ["shift:read"],
      },
      {
        key: "rota-shifts",
        label: "Rota & shifts",
        icon: CalendarCheck,
        requiredPermissions: ["rota:read", "shift:read"],
      },
      {
        key: "my-attendance",
        label: "My attendance",
        icon: ClipboardList,
        requiredPermissions: ["attendance:read"],
      },
      {
        key: "attendance",
        label: "Attendance",
        icon: ClipboardList,
        requiredPermissions: ["attendance:read"],
      },
      {
        key: "my-eod",
        label: "My EOD",
        icon: ClipboardList,
        requiredPermissions: ["attendance:read"],
      },
      {
        key: "eod",
        label: "EOD reports",
        icon: ClipboardList,
        requiredPermissions: ["attendance:read"],
      },
      {
        key: "my-timesheets",
        label: "My timesheets",
        icon: FileSpreadsheet,
        requiredPermissions: ["attendance:read"],
      },
      {
        key: "timesheets",
        label: "Staff timesheets",
        icon: FileSpreadsheet,
        requiredPermissions: ["attendance:read"],
      },
    ],
  },
  {
    category: "Administration",
    icon: ShieldCheck,
    items: [
      {
        key: "organization",
        label: "Locations & departments",
        icon: Building2,
        requiredPermissions: ["org:location:read", "org:department:read"],
      },
      {
        key: "roles",
        label: "Roles & permissions",
        icon: ShieldCheck,
        requiredPermissions: ["role:read"],
      },
      {
        key: "users",
        label: "Users & invitations",
        icon: Shield,
        requiredPermissions: ["user:read"],
      },
      {
        key: "audit-log",
        label: "Audit log",
        icon: FileText,
        requiredPermissions: ["audit:log:read"],
      },
      {
        key: "compliance",
        label: "Compliance & privacy",
        icon: ShieldCheck,
        requiredPermissions: ["system-settings:read", "audit:log:read"],
      },
      {
        key: "settings",
        label: "Tenant settings",
        icon: Settings,
        requiredPermissions: ["tenant:read", "system-settings:read"],
      },
    ],
  },
];

interface StaffSidebarProps {
  activeTab: SidebarTabKey;
  onSelectTab: (tab: SidebarTabKey) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  className?: string;
}

const MOBILE_LABELS: Record<SidebarTabKey, string> = {
  overview: "Home",
  patients: "Patients",
  "patient-portal": "Portal",
  "patient-transfers": "Transfers",
  appointments: "Appts",
  "my-appointments": "My Appts",
  queue: "Queue",
  consultations: "Consults",
  triage: "Triage",
  admissions: "Admit",
  "wards-beds": "Wards",
  nursing: "Nursing",
  pharmacy: "Pharmacy",
  inventory: "Stock",
  procurement: "Procure",
  assets: "Assets",
  laboratory: "Lab",
  radiology: "Radiology",
  theatre: "Theatre",
  "blood-bank": "Blood",
  billing: "Billing",
  "insurance-hmo": "HMO",
  payroll: "Payroll",
  "staff-directory": "Staff",
  "my-credentials": "Docs",
  "my-calendar": "My Cal",
  "facility-calendar": "Calendar",
  "leave-requests": "Leave",
  "shift-swaps": "Swaps",
  "rota-shifts": "Rota",
  "attendance-leave": "Time Off",
  "my-attendance": "Clock In",
  attendance: "Attend",
  "my-eod": "My EOD",
  eod: "EOD",
  "my-timesheets": "My Hours",
  timesheets: "Hours",
  organization: "Org",
  roles: "Roles",
  users: "Users",
  "audit-log": "Audit",
  compliance: "Comply",
  settings: "Settings",
};

const COLLAPSED_KEY = "vitalcore_sidebar_collapsed_categories";

export function StaffSidebar({
  activeTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
  className,
}: StaffSidebarProps) {
  const { hasAnyPermission, isOwner, member } = useAuthStore();
  const { data: tenantSettings } = useTenantSettingsQuery();
  const isAdmin = isOwner() || member?.type === "OWNER";

  const visibleCategories = isAdmin
    ? NAVIGATION_CATEGORIES
    : NAVIGATION_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          !item.requiredPermissions ||
          item.requiredPermissions.length === 0 ||
          hasAnyPermission(item.requiredPermissions),
      ),
    })).filter((cat) => cat.items.length > 0);

  // Track mobile full-label drawer state
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Track collapsed state per category
  const [collapsedCategories, setCollapsedCategories] = useState<
    Record<string, boolean>
  >(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(COLLAPSED_KEY);
        if (saved) return JSON.parse(saved);
      } catch { }
    }
    return {};
  });

  // Ensure active category is never collapsed so user sees active item
  useEffect(() => {
    const parentCategory = NAVIGATION_CATEGORIES.find((cat) =>
      cat.items.some((i) => i.key === activeTab),
    )?.category;

    if (parentCategory && collapsedCategories[parentCategory]) {
      setCollapsedCategories((prev) => {
        const next = { ...prev, [parentCategory]: false };
        try {
          localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
        } catch { }
        return next;
      });
    }
  }, [activeTab]);

  const toggleCategory = (category: string) => {
    setCollapsedCategories((prev) => {
      const next = { ...prev, [category]: !prev[category] };
      try {
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const collapseAll = () => {
    const next: Record<string, boolean> = {};
    NAVIGATION_CATEGORIES.forEach((cat) => {
      const hasActive = cat.items.some((i) => i.key === activeTab);
      if (!hasActive) {
        next[cat.category] = true;
      }
    });
    setCollapsedCategories(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
    } catch { }
  };

  const expandAll = () => {
    setCollapsedCategories({});
    try {
      localStorage.removeItem(COLLAPSED_KEY);
    } catch { }
  };

  return (
    <>
    <aside
      className={cn(
        // Below lg: compact rail with icon + short label underneath + expand button for full drawer.
        "flex h-full w-20 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground transition-[width] duration-200",
        isCollapsed ? "lg:w-16" : "lg:w-64",
        className,
      )}
    >
      {/* Header — fixed */}
      <div
        className={cn(
          "flex h-14 items-center justify-center gap-3 border-b px-2 lg:px-3",
          !isCollapsed && "lg:justify-start",
        )}
      >
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="Open full navigation menu"
          title="View full menu labels"
          className="flex flex-col items-center justify-center gap-0.5 rounded-md px-1.5 py-1 text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <PanelLeftOpen className="size-4" aria-hidden="true" />
          <span className="text-[10px] font-medium leading-none">Menu</span>
        </button>
        <div className="hidden size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-background lg:flex">
          <TenantLogo src={tenantSettings?.logoUrl} alt={tenantSettings?.facilityName ?? "Facility logo"} width={32} height={32} className="size-8" />
        </div>
        <div className={cn("hidden min-w-0", !isCollapsed && "lg:block")}>
          <p className="truncate text-sm font-semibold leading-tight">
            {tenantSettings?.facilityName || "VitalCore"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            Clinical workspace
          </p>
        </div>
      </div>

      {/* Expand / collapse all sections */}
      {!isCollapsed && (
        <div className="mx-3 hidden items-center justify-between py-2 text-xs text-muted-foreground lg:flex">
          <span>Sections</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={expandAll}
              className="rounded-sm px-1.5 py-0.5 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Expand all
            </button>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <button
              type="button"
              onClick={collapseAll}
              className="rounded-sm px-1.5 py-0.5 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Collapse
            </button>
          </div>
        </div>
      )}

      {/* Nav — the only scrollable region */}
      <nav
        aria-label="Workspace"
        className="flex-1 space-y-2 overflow-y-auto px-1.5 py-2 lg:space-y-3 lg:px-3 lg:py-3"
      >
        {visibleCategories.map((cat) => {
          const isCatCollapsed = Boolean(collapsedCategories[cat.category]);
          const containsActive = cat.items.some(
            (item) => item.key === activeTab,
          );

          return (
            <div key={cat.category} className="space-y-0.5">
              {/* Group label (lg+ and expanded only) */}
              <button
                type="button"
                onClick={() => toggleCategory(cat.category)}
                aria-expanded={!isCatCollapsed}
                className={cn(
                  "w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  containsActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                  isCollapsed ? "hidden" : "hidden lg:flex",
                )}
              >
                <span className="truncate">{cat.category}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "size-3.5 shrink-0 transition-transform duration-200",
                    isCatCollapsed ? "-rotate-90" : "rotate-0",
                  )}
                />
              </button>

              {/* Items */}
              <div
                className={cn(
                  "space-y-0.5",
                  !isCollapsed && isCatCollapsed ? "lg:hidden" : "block",
                )}
              >
                {cat.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.key;

                  return (
                    <button
                      key={item.key}
                      onClick={() => onSelectTab(item.key)}
                      type="button"
                      title={item.label}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex w-full flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-10 lg:flex-row lg:gap-3 lg:py-0 lg:text-left lg:text-sm",
                        !isCollapsed ? "lg:justify-start lg:px-3" : "lg:px-0",
                        isActive
                          ? "bg-accent font-medium text-primary"
                          : "text-sidebar-foreground hover:bg-muted",
                      )}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />

                      <span className="max-w-full truncate text-[10px] font-medium leading-tight lg:hidden">
                        {MOBILE_LABELS[item.key] ?? item.label}
                      </span>

                      <span
                        className={cn(
                          "hidden min-w-0 flex-1 items-center justify-between gap-2",
                          !isCollapsed && "lg:flex",
                        )}
                      >
                        <span className="truncate">{item.label}</span>
                        {item.badge && !isActive && (
                          <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                            {item.badge}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer — fixed; collapse control only exists at lg+ */}
      <div className="hidden border-t p-3 lg:block">
        <Button
          variant="ghost"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "h-9 w-full text-sm text-muted-foreground hover:text-foreground",
            isCollapsed ? "justify-center px-0" : "justify-between px-3",
          )}
        >
          {!isCollapsed && <span>Collapse sidebar</span>}
          {isCollapsed ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <PanelLeftClose className="size-4" />
          )}
        </Button>
      </div>
    </aside>

    {/* Mobile full navigation drawer with complete category headers & descriptions */}
    <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
      <SheetContent
        side="left"
        className="flex w-72 flex-col bg-sidebar p-0 text-sidebar-foreground"
      >
        <SheetHeader className="border-b px-4 py-4 text-left">
          <div className="flex items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-background">
              <TenantLogo src={tenantSettings?.logoUrl} alt={tenantSettings?.facilityName ?? "Facility logo"} width={32} height={32} className="size-8" />
            </div>
            <div>
              <SheetTitle className="text-sm font-semibold leading-tight">
                {tenantSettings?.facilityName || "VitalCore"}
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Clinical workspace
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <nav
          aria-label="Full mobile navigation"
          className="flex-1 space-y-4 overflow-y-auto px-3 py-3"
        >
          {visibleCategories.map((cat) => (
            <div key={cat.category} className="space-y-1">
              <p className="px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {cat.category}
              </p>
              <div className="space-y-0.5">
                {cat.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.key;

                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.key);
                        setMobileDrawerOpen(false);
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "bg-accent font-medium text-primary"
                          : "text-sidebar-foreground hover:bg-muted",
                      )}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span className="truncate flex-1">{item.label}</span>
                      {item.badge && !isActive && (
                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
    </>
  );
}
