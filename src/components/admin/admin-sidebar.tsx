"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Coins,
  FolderTree,
  History,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  Tag,
} from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import type { AdminStats } from "@/lib/data/types";
import { cn } from "cn";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: (stats?: AdminStats) => {
    label: string;
    variant: "danger" | "warning" | "info" | "default";
  } | null;
}

export interface AdminNavGroup {
  heading: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    heading: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    heading: "Commerce & Fulfillment",
    items: [
      {
        label: "Orders & Dispatch",
        href: "/admin/orders",
        icon: Receipt,
        badge: (stats) => {
          if (!stats) return null;
          if (stats.amlHoldsCount > 0) {
            return { label: `${stats.amlHoldsCount} Hold`, variant: "danger" };
          }
          if (stats.pendingFulfillmentCount > 0) {
            return {
              label: `${stats.pendingFulfillmentCount} Pend`,
              variant: "warning",
            };
          }
          return null;
        },
      },
      {
        label: "Products & Stock",
        href: "/admin/products",
        icon: Package,
        badge: (stats) => {
          if (!stats || stats.lowStockCount === 0) return null;
          return { label: `${stats.lowStockCount} Low`, variant: "warning" };
        },
      },
      {
        label: "Categories & Games",
        href: "/admin/categories",
        icon: FolderTree,
      },
      {
        label: "Coupons",
        href: "/admin/coupons",
        icon: Tag,
      },
    ],
  },
  {
    heading: "Finance & Rules",
    items: [
      {
        label: "Payments",
        href: "/admin/payments",
        icon: Coins,
        badge: (stats) => {
          if (!stats || stats.paymentIssuesCount === 0) return null;
          return { label: `${stats.paymentIssuesCount} Issue`, variant: "info" };
        },
      },
      {
        label: "Fee & System Rules",
        href: "/admin/settings",
        icon: Settings,
      },
    ],
  },
  {
    heading: "Security & Governance",
    items: [
      {
        label: "Audit Logs",
        href: "/admin/audit-logs",
        icon: History,
      },
    ],
  },
];

// Flat export for backwards compatibility
export const ADMIN_NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((group) => group.items);

interface AdminSidebarProps {
  stats?: AdminStats;
  className?: string;
}

export function AdminSidebar({ stats, className }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden sticky top-0 h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex z-30",
        className,
      )}
    >
      {/* Brand & Ops Status Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-sidebar-border px-5">
        <div className="flex items-center gap-2">
          <BrandMark />
          <span className="rounded-md border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-primary uppercase">
            Ops Desk
          </span>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">
          <span className="size-1.5 rounded-full bg-success animate-pulse" />
          <span>Live</span>
        </div>
      </div>

      {/* Grouped Nav Items */}
      <nav
        aria-label="Admin Navigation"
        className="flex-1 space-y-6 overflow-y-auto px-3.5 py-4 scrollbar-thin"
      >
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.heading} className="space-y-1">
            <p className="px-2.5 pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
              {group.heading}
            </p>

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                const badgeInfo = item.badge?.(stats);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition",
                      isActive
                        ? "border border-primary/30 bg-primary/10 text-foreground font-semibold shadow-xs"
                        : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={cn(
                          "size-4 shrink-0 transition",
                          isActive
                            ? "text-primary"
                            : "text-muted-foreground group-hover:text-foreground",
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {badgeInfo ? (
                        <span
                          className={cn(
                            "rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider",
                            badgeInfo.variant === "danger" &&
                              "border border-danger/40 bg-danger/15 text-danger",
                            badgeInfo.variant === "warning" &&
                              "border border-warning/40 bg-warning/15 text-warning",
                            badgeInfo.variant === "info" &&
                              "border border-info/40 bg-info/15 text-info",
                            badgeInfo.variant === "default" &&
                              "border border-border bg-secondary text-muted-foreground",
                          )}
                        >
                          {badgeInfo.label}
                        </span>
                      ) : null}

                      {isActive ? (
                        <span className="size-1.5 rounded-full bg-primary" />
                      ) : null}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Operator Card & Storefront Action */}
      <div className="border-t border-sidebar-border p-3.5 space-y-2 shrink-0 bg-sidebar">
        {/* Administrator Mini Identity */}
        <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-secondary/40 p-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-primary/15 font-heading text-xs font-bold text-primary">
            AD
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-foreground">
              7PHANTOM Admin
            </p>
            <p className="truncate font-mono text-[11px] text-muted-foreground">
              admin@7phantom.gg
            </p>
          </div>
          <Link
            href="/account"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition"
            title="Account & Clearance Settings"
          >
            <Settings className="size-3.5" />
          </Link>
        </div>

        {/* Return to Storefront */}
        <Link
          href="/"
          className="flex items-center justify-between rounded-xl border border-sidebar-border bg-secondary/30 px-3 py-2 text-xs text-muted-foreground transition hover:border-sidebar-border/80 hover:bg-secondary/60 hover:text-foreground"
        >
          <span className="flex items-center gap-2">
            <ArrowLeft className="size-3.5" />
            Back to Storefront
          </span>
          <span className="font-mono text-[11px] text-info">Buyer UI</span>
        </Link>
      </div>
    </aside>
  );
}
