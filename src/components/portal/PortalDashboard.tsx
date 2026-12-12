"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentType } from "react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { MenuToggleIcon, PlusIcon } from "@/components/ui/Icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { AuthUser } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { AppearanceTab } from "./AppearanceTab";
import { AuditTab } from "./AuditTab";
import { CmsTab } from "./CmsTab";
import { InquiriesTab } from "./InquiriesTab";
import { MarketingTab } from "./MarketingTab";
import { OnboardingTab } from "./OnboardingTab";
import { OverviewTab } from "./OverviewTab";
import {
  AppearanceIcon,
  AuditIcon,
  CmsIcon,
  InboxIcon,
  MarketingIcon,
  OnboardingIcon,
  OverviewIcon,
  UsersIcon,
} from "./PortalIcons";
import { UsersTab } from "./UsersTab";

export type PortalTab =
  | "overview"
  | "inquiries"
  | "onboarding"
  | "marketing"
  | "cms"
  | "users"
  | "audit"
  | "appearance";

interface NavItem {
  id: PortalTab;
  label: string;
  icon: ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    group: "Workspace",
    items: [{ id: "overview", label: "Overview", icon: OverviewIcon }],
  },
  {
    group: "Operations",
    items: [
      { id: "inquiries", label: "Inquiries", icon: InboxIcon },
      {
        id: "onboarding",
        label: "Client Onboarding",
        icon: OnboardingIcon,
        adminOnly: true,
      },
    ],
  },
  {
    group: "Growth",
    items: [
      {
        id: "marketing",
        label: "Email Marketing",
        icon: MarketingIcon,
        adminOnly: true,
      },
    ],
  },
  {
    group: "Content & Team",
    items: [
      { id: "cms", label: "CMS Content", icon: CmsIcon, adminOnly: true },
      {
        id: "users",
        label: "Users & Subscribers",
        icon: UsersIcon,
        adminOnly: true,
      },
    ],
  },
  {
    group: "System",
    items: [
      { id: "audit", label: "Audit Logs", icon: AuditIcon },
      { id: "appearance", label: "Appearance", icon: AppearanceIcon },
    ],
  },
];

const TAB_LABELS: Record<PortalTab, string> = {
  overview: "Overview",
  inquiries: "Inquiries",
  onboarding: "Client Onboarding",
  marketing: "Email Marketing",
  cms: "CMS Content",
  users: "Users & Subscribers",
  audit: "Audit Logs",
  appearance: "Appearance",
};

export function PortalDashboard({ user }: { user: AuthUser }) {
  const router = useRouter();
  const isAdmin = user.role === "admin";

  const [tab, setTab] = useState<PortalTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const handleError = useCallback((msg: string) => {
    setBannerError(msg);
  }, []);

  const handleSelectTab = (nextTab: PortalTab) => {
    setBannerError(null);
    setTab(nextTab);
    setSidebarOpen(false);
  };

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/portal/login");
    router.refresh();
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-surface">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-contrast-bg font-mono text-[11px] font-bold text-contrast-text">
              0906
            </span>
            <div className="leading-tight">
              <p className="font-mono text-xs font-semibold tracking-widest text-light">
                TECHNOLOGIES
              </p>
              <p className="font-mono text-[10px] text-light-muted">
                Admin Workspace
              </p>
            </div>
          </Link>
        </div>

        {/* Grouped Navigation */}
        <nav aria-label="Portal Navigation" className="space-y-5 p-4">
          {NAV_GROUPS.map((grp) => {
            const visibleItems = grp.items.filter(
              (item) => !item.adminOnly || isAdmin
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={grp.group}>
                <p className="mb-1.5 px-3 font-mono text-[10px] font-semibold tracking-widest text-light-muted uppercase">
                  {grp.group}
                </p>
                <ul className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectTab(item.id)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors",
                            active
                              ? "bg-signal-soft font-semibold text-signal"
                              : "text-light-muted hover:bg-hover-surface hover:text-light"
                          )}
                        >
                          <Icon
                            className={cn(
                              active ? "text-signal" : "text-light-muted"
                            )}
                          />
                          <span className="truncate">{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Pinned Bottom User Account Card */}
      <div className="border-t border-line p-4">
        <div className="rounded-xl border border-line bg-canvas p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-semibold text-light">
              {user.full_name}
            </p>
            <span className="shrink-0 rounded-full border border-signal/30 bg-signal-soft px-2 py-0.5 font-mono text-[9px] font-semibold text-signal uppercase">
              {user.role}
            </span>
          </div>
          <p className="mt-0.5 truncate font-mono text-[11px] text-light-muted">
            {user.email}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="inline-flex h-8 items-center justify-center rounded-lg border border-line bg-surface px-2 font-mono text-[11px] text-light-muted transition-colors hover:border-signal hover:text-light"
            >
              Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface px-2 font-mono text-[11px] text-light-muted transition-colors hover:border-rose-400/50 hover:text-rose-400"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-svh bg-canvas text-light">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:block">
        <div className="sticky top-0 h-svh overflow-y-auto">
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Mobile & Tablet Slide-Over Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-ink/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-line bg-surface">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Open workspace navigation"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-canvas text-light transition-colors hover:border-signal lg:hidden"
            >
              <MenuToggleIcon open={sidebarOpen} />
            </button>

            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-widest text-light-muted uppercase">
                Portal Workspace
              </p>
              <h1 className="truncate text-base font-semibold tracking-tight text-light sm:text-lg">
                {TAB_LABELS[tab]}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <ThemeToggle className="h-9 w-9" />
            {isAdmin && tab !== "onboarding" && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                leftIcon={<PlusIcon className="h-3.5 w-3.5" />}
                onClick={() => handleSelectTab("onboarding")}
              >
                <span className="hidden sm:inline">New Onboarding</span>
                <span className="sm:hidden">New</span>
              </Button>
            )}
          </div>
        </header>

        {/* Workspace Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {bannerError && (
            <div
              role="alert"
              className="mb-6 flex items-center justify-between rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300"
            >
              <span>{bannerError}</span>
              <button
                type="button"
                onClick={() => setBannerError(null)}
                className="font-mono underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {tab === "overview" && (
            <OverviewTab
              isAdmin={isAdmin}
              onNavigate={handleSelectTab}
              onError={handleError}
            />
          )}
          {tab === "inquiries" && <InquiriesTab onError={handleError} />}
          {tab === "onboarding" && isAdmin && (
            <OnboardingTab onError={handleError} />
          )}
          {tab === "marketing" && isAdmin && (
            <MarketingTab onError={handleError} />
          )}
          {tab === "cms" && isAdmin && <CmsTab onError={handleError} />}
          {tab === "users" && isAdmin && <UsersTab onError={handleError} />}
          {tab === "audit" && <AuditTab onError={handleError} />}
          {tab === "appearance" && <AppearanceTab />}
        </main>
      </div>
    </div>
  );
}
