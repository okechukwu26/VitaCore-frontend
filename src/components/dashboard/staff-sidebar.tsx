"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Ambulance,
  ArrowLeftRight,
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
  Wrench,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
  | "settings";

export interface NavItemConfig {
  key: SidebarTabKey;
  label: string;
  icon: any;
  requiredPermissions: string[];
  badge?: string;
  badgeColor?: string;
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
        label: "General Appointments",
        icon: CalendarCheck,
        requiredPermissions: ["appointment:read"],
        badge: "4",
        badgeColor:
          "bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/30",
      },
      {
        key: "my-appointments",
        label: "My Appointments",
        icon: Stethoscope,
        requiredPermissions: ["appointment:read"],
      },
      {
        key: "queue",
        label: "Queue management",
        icon: Ambulance,
        requiredPermissions: ["queue:read"],
        badge: "3",
        badgeColor:
          "bg-teal-500/20 text-teal-700 dark:text-teal-300 border-teal-500/30",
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
        badge: "3",
        badgeColor:
          "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
      },
      {
        key: "insurance-hmo",
        label: "Insurance & HMO claims",
        icon: FileText,
        requiredPermissions: ["insurance:read", "hmo:read"],
      },
      {
        key: "payroll",
        label: "Payroll",
        icon: CreditCard,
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
        requiredPermissions: ["org:staff:read", "staff-profile:read"],
      },
      {
        key: "my-calendar",
        label: "My Calendar",
        icon: Calendar,
        requiredPermissions: ["attendance:read", "shift:read"],
      },
      {
        key: "facility-calendar",
        label: "Facility Calendar",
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
        label: "Rota & shift",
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

export function StaffSidebar({
  activeTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
  className,
}: StaffSidebarProps) {
  const visibleCategories = NAVIGATION_CATEGORIES;

  // Track collapsed state per category
  const [collapsedCategories, setCollapsedCategories] = useState<
    Record<string, boolean>
  >(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(
          "vitalcore_sidebar_collapsed_categories",
        );
        if (saved) return JSON.parse(saved);
      } catch {}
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
          localStorage.setItem(
            "vitalcore_sidebar_collapsed_categories",
            JSON.stringify(next),
          );
        } catch {}
        return next;
      });
    }
  }, [activeTab]);

  const toggleCategory = (category: string) => {
    setCollapsedCategories((prev) => {
      const next = { ...prev, [category]: !prev[category] };
      try {
        localStorage.setItem(
          "vitalcore_sidebar_collapsed_categories",
          JSON.stringify(next),
        );
      } catch {}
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
      localStorage.setItem(
        "vitalcore_sidebar_collapsed_categories",
        JSON.stringify(next),
      );
    } catch {}
  };

  const expandAll = () => {
    setCollapsedCategories({});
    try {
      localStorage.removeItem("vitalcore_sidebar_collapsed_categories");
    } catch {}
  };

  return (
    <aside
      className={cn(
        // Mobile: always icon-only, fixed width, regardless of isCollapsed —
        // that state only applies at lg+ where there's room to expand.
        "flex h-full w-16 shrink-0 flex-col border-r border-border/60 bg-card/60 backdrop-blur-xl transition-all duration-300 ease-in-out",
        isCollapsed ? "lg:w-16" : "lg:w-64",
        className,
      )}
    >
      {/* Header — fixed, never scrolls */}
      <div className="p-3">
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl border border-border/40 bg-muted/30 px-2 py-1.5 justify-center",
            !isCollapsed && "lg:justify-start",
          )}
        >
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <HeartPulse className="size-4" />
          </div>
          <div
            className={cn("hidden overflow-hidden", !isCollapsed && "lg:block")}
          >
            <p className="truncate text-[11px] font-bold text-foreground">
              Clinical workspace
            </p>
            <p className="truncate text-[10px] text-muted-foreground">
              All modules
            </p>
          </div>
        </div>
      </div>

      {/* Quick Collapse / Expand All controls when sidebar is open */}
      {!isCollapsed && (
        <div className="hidden lg:flex items-center justify-between px-3 pt-1 pb-2 text-[10px] text-muted-foreground/60 border-b border-border/30 mx-2 mb-1">
          <span className="font-semibold uppercase tracking-wider text-[9px]">
            Sections
          </span>
          <div className="flex items-center gap-1.5 text-[10px]">
            <button
              type="button"
              onClick={expandAll}
              className="text-muted-foreground hover:text-primary transition-colors cursor-pointer px-1 py-0.5 rounded hover:bg-muted/40"
              title="Expand all sections"
            >
              Expand all
            </button>
            <span className="opacity-40">|</span>
            <button
              type="button"
              onClick={collapseAll}
              className="text-muted-foreground hover:text-primary transition-colors cursor-pointer px-1 py-0.5 rounded hover:bg-muted/40"
              title="Collapse other sections"
            >
              Collapse
            </button>
          </div>
        </div>
      )}

      {/* Nav — the only scrollable region, so header/footer stay pinned */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-3">
        {visibleCategories.map((cat) => {
          const CategoryIcon = cat.icon;
          const isCatCollapsed = Boolean(collapsedCategories[cat.category]);
          const containsActive = cat.items.some((item) => item.key === activeTab);

          return (
            <div key={cat.category} className="space-y-1">
              {/* Category Header: button when expanded, hidden on mobile/collapsed */}
              <button
                type="button"
                onClick={() => toggleCategory(cat.category)}
                className={cn(
                  "group flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[10px] font-extrabold uppercase tracking-wider transition-colors",
                  containsActive
                    ? "text-primary/95 bg-primary/5"
                    : "text-muted-foreground/70 hover:bg-muted/40 hover:text-foreground",
                  isCollapsed ? "hidden" : "hidden lg:flex",
                )}
                title={
                  isCatCollapsed
                    ? `Expand ${cat.category}`
                    : `Collapse ${cat.category}`
                }
              >
                <div className="flex items-center gap-1.5 truncate">
                  {CategoryIcon && (
                    <CategoryIcon className="size-3 text-muted-foreground/70 group-hover:text-primary transition-colors" />
                  )}
                  <span className="truncate">{cat.category}</span>
                  <span className="text-[9px] font-medium text-muted-foreground/50 lowercase">
                    ({cat.items.length})
                  </span>
                </div>
                <ChevronDown
                  className={cn(
                    "size-3 text-muted-foreground/60 group-hover:text-foreground transition-transform duration-200",
                    isCatCollapsed ? "-rotate-90" : "rotate-0",
                  )}
                />
              </button>

              {/* Submenu items list */}
              <div
                className={cn(
                  "space-y-1 transition-all duration-200",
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
                      className={cn(
                        "group relative flex w-full items-center justify-center gap-3 rounded-xl px-0 py-2.5 text-xs font-semibold transition-all",
                        !isCollapsed && "lg:justify-start lg:px-3",
                        isActive
                          ? "bg-gradient-to-r from-primary to-sky-600 text-white shadow-md shadow-primary/20"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-4 shrink-0 transition-transform group-hover:scale-110",
                          isActive
                            ? "text-white"
                            : "text-muted-foreground group-hover:text-primary",
                        )}
                      />

                      <div
                        className={cn(
                          "hidden flex-1 items-center justify-between overflow-hidden",
                          !isCollapsed && "lg:flex",
                        )}
                      >
                        <span className="truncate">{item.label}</span>
                        {item.badge && !isActive && (
                          <Badge
                            variant="outline"
                            className={cn(
                              "px-1.5 py-0 text-[9px] font-bold",
                              item.badgeColor,
                            )}
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </div>

                      <span className="sr-only">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer — fixed, hidden on mobile since collapse doesn't apply there */}
      <div className="hidden border-t border-border/60 p-3 lg:block">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className={cn(
            "flex w-full items-center gap-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground",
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
  );
}
