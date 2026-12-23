"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentType } from "react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { MenuToggleIcon, PlusIcon } from "@/components/ui/Icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { AuthUser, UserRole } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { adminApi } from "./portalApi";
import { AppearanceTab } from "./AppearanceTab";
import { ApprovalsTab } from "./ApprovalsTab";
import { AuditTab } from "./AuditTab";
import { CmsTab } from "./CmsTab";
import { FinancialsTab } from "./FinancialsTab";
import { InquiriesTab } from "./InquiriesTab";
import { LiveSupportTab } from "./LiveSupportTab";
import { MarketingTab } from "./MarketingTab";
import { OnboardingTab } from "./OnboardingTab";
import { OperationsTab } from "./OperationsTab";
import { OverviewTab } from "./OverviewTab";
import { ConfirmActionModal } from "./PortalModal";
import { SessionTimeoutGuard } from "./SessionTimeoutGuard";
import {
  AppearanceIcon,
  AuditIcon,
  CmsIcon,
  FinancialsIcon,
  InboxIcon,
  MarketingIcon,
  OnboardingIcon,
  OverviewIcon,
  ReportsIcon,
  SupportChatIcon,
  UsersIcon,
} from "./PortalIcons";
import { ReportsTab } from "./ReportsTab";
import { UsersTab } from "./UsersTab";

export type PortalTab =
  | "overview"
  | "inquiries"
  | "support"
  | "onboarding"
  | "operations"
  | "financials"
  | "reports"
  | "marketing"
  | "cms"
  | "users"
  | "approvals"
  | "audit"
  | "appearance";

interface NavItem {
  id: PortalTab;
  label: string;
  icon: ComponentType<{ className?: string }>;
  roles: UserRole[];
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const ALL_ROLES: UserRole[] = [
  "super_admin",
  "admin",
  "account_manager",
  "support",
  "staff",
  "partner",
];

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "CEO / MD",
  admin: "General Manager",
  account_manager: "Account Manager",
  support: "Customer Support",
  staff: "Staff",
  partner: "Partner",
};

const NAV_GROUPS: NavGroup[] = [
  {
    group: "Core",
    items: [
      { id: "overview", label: "Overview", icon: OverviewIcon, roles: ALL_ROLES },
      {
        id: "onboarding",
        label: "Clients",
        icon: OnboardingIcon,
        roles: ["super_admin", "admin", "account_manager"],
      },
      {
        id: "operations",
        label: "Managed Operations",
        icon: OverviewIcon,
        roles: ["super_admin", "admin", "account_manager"],
      },
      { id: "inquiries", label: "Inquiries", icon: InboxIcon, roles: ALL_ROLES },
      {
        id: "support",
        label: "Live Support",
        icon: SupportChatIcon,
        roles: ALL_ROLES,
      },
      {
        id: "financials",
        label: "Financials",
        icon: FinancialsIcon,
        roles: ["super_admin", "admin"],
      },
      {
        id: "reports",
        label: "Reports & Analytics",
        icon: ReportsIcon,
        roles: ["super_admin", "admin", "account_manager"],
      },
    ],
  },
  {
    group: "Operations",
    items: [
      {
        id: "marketing",
        label: "Email Marketing",
        icon: MarketingIcon,
        roles: ["super_admin", "admin", "account_manager"],
      },
      {
        id: "cms",
        label: "CMS Content",
        icon: CmsIcon,
        roles: ["super_admin", "admin"],
      },
      {
        id: "users",
        label: "Team & Access",
        icon: UsersIcon,
        roles: ["super_admin", "admin"],
      },
    ],
  },
  {
    group: "Governance",
    items: [
      {
        id: "approvals",
        label: "Approvals",
        icon: AuditIcon,
        roles: ["super_admin", "admin", "account_manager"],
      },
      {
        id: "audit",
        label: "Audit Trail",
        icon: AuditIcon,
        roles: ["super_admin", "admin"],
      },
      {
        id: "appearance",
        label: "Settings",
        icon: AppearanceIcon,
        roles: ["super_admin", "admin"],
      },
    ],
  },
];

const TAB_LABELS: Record<PortalTab, string> = {
  overview: "Executive Overview",
  inquiries: "Inquiries",
  support: "Live Support & WhatsApp",
  onboarding: "Clients Directory",
  operations: "Managed Operations & Monitoring",
  financials: "Financials & Ledger",
  reports: "Reports & Analytics",
  marketing: "Email Marketing",
  cms: "CMS Content",
  users: "Team & Access",
  approvals: "Executive Approvals",
  audit: "Audit Trail",
  appearance: "Workspace Settings & Appearance",
};

const ROLE_ALLOWED_TABS: Record<UserRole, Set<PortalTab>> = {
  super_admin: new Set<PortalTab>([
    "overview",
    "onboarding",
    "operations",
    "inquiries",
    "support",
    "financials",
    "reports",
    "marketing",
    "cms",
    "users",
    "approvals",
    "audit",
    "appearance",
  ]),
  admin: new Set<PortalTab>([
    "overview",
    "onboarding",
    "operations",
    "inquiries",
    "support",
    "financials",
    "reports",
    "marketing",
    "cms",
    "users",
    "approvals",
    "audit",
    "appearance",
  ]),
  account_manager: new Set<PortalTab>([
    "overview",
    "onboarding",
    "operations",
    "inquiries",
    "support",
    "reports",
    "marketing",
    "approvals",
  ]),
  support: new Set<PortalTab>(["overview", "support", "inquiries"]),
  staff: new Set<PortalTab>(["overview", "inquiries", "support"]),
  partner: new Set<PortalTab>(["overview", "inquiries", "support"]),
};

function canAccessTab(role: UserRole, tab: PortalTab): boolean {
  return ROLE_ALLOWED_TABS[role]?.has(tab) ?? false;
}

export function PortalDashboard({ user }: { user: AuthUser }) {
  const router = useRouter();
  const isAdminLevel =
    user.role === "super_admin" || user.role === "admin";
  const canManageClients = isAdminLevel || user.role === "account_manager";

  const [tab, setTab] = useState<PortalTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [mfaMissing, setMfaMissing] = useState(false);
  const [badges, setBadges] = useState<Partial<Record<PortalTab, number>>>({});

  useEffect(() => {
    let active = true;
    async function loadCounts() {
      try {
        const [inqRes, chatRes, usrRes] = await Promise.all([
          adminApi<{ inquiries: { status: string }[] }>("inquiries").catch(
            () => ({ inquiries: [] })
          ),
          adminApi<{ status: string }[]>("chat/conversations?limit=50").catch(
            () => []
          ),
          isAdminLevel
            ? adminApi<{ users: { is_active: boolean }[] }>("users").catch(
                () => ({ users: [] })
              )
            : Promise.resolve({ users: [] }),
        ]);
        if (!active) return;
        const openInq = (inqRes.inquiries ?? []).filter(
          (i) => i.status === "new" || i.status === "reviewing"
        ).length;
        const openChat = (Array.isArray(chatRes) ? chatRes : []).filter(
          (c) => c.status === "open" || c.status === "assigned"
        ).length;
        const pendingUsers = (usrRes.users ?? []).filter(
          (u) => !u.is_active
        ).length;
        setBadges({
          inquiries: openInq,
          support: openChat,
          users: pendingUsers,
        });
      } catch {
        // Non-blocking sidebar badges
      }
    }
    void loadCounts();
    return () => {
      active = false;
    };
  }, [isAdminLevel, tab]);

  useEffect(() => {
    if (!isAdminLevel) return;
    let active = true;
    fetch("/api/auth/mfa/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { ok?: boolean; data?: { mfa_enabled?: boolean } } | null) => {
        if (active && json?.ok && json.data?.mfa_enabled === false) {
          setMfaMissing(true);
        }
      })
      .catch(() => {
        // Non-blocking banner
      });
    return () => {
      active = false;
    };
  }, [isAdminLevel]);

  const handleError = useCallback((msg: string) => {
    setBannerSuccess(null);
    setBannerError(msg);
  }, []);

  const handleSuccess = useCallback((msg: string) => {
    setBannerError(null);
    setBannerSuccess(msg);
  }, []);

  const handleSelectTab = (nextTab: PortalTab) => {
    if (!canAccessTab(user.role, nextTab)) return;
    setBannerError(null);
    setBannerSuccess(null);
    setTab(nextTab);
    setSidebarOpen(false);
    setAccountMenuOpen(false);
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
                Business Portal
              </p>
            </div>
          </Link>
        </div>

        <nav aria-label="Portal Navigation" className="space-y-6 p-4">
          {NAV_GROUPS.map((grp) => {
            const visibleItems = grp.items.filter((item) =>
              item.roles.includes(user.role)
            );
            if (visibleItems.length === 0) return null;

            const orderedItems =
              user.role === "support" && grp.group === "Core"
                ? [...visibleItems].sort((a, b) => {
                    const order: Partial<Record<PortalTab, number>> = {
                      overview: 0,
                      support: 1,
                      inquiries: 2,
                    };
                    return (order[a.id] ?? 99) - (order[b.id] ?? 99);
                  })
                : visibleItems;

            return (
              <div key={grp.group}>
                <p className="mb-1.5 px-3 font-mono text-[10px] font-semibold tracking-widest text-light-muted uppercase">
                  {grp.group}
                </p>
                <ul className="space-y-0.5">
                  {orderedItems.map((item) => {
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
                          <span className="flex-1 truncate">{item.label}</span>
                          {(badges[item.id] ?? 0) > 0 && (
                            <span
                              className={cn(
                                "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                                active
                                  ? "bg-signal text-white"
                                  : "bg-surface-card text-light-muted"
                              )}
                            >
                              {badges[item.id]}
                            </span>
                          )}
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

      <div className="relative border-t border-line p-3">
        {accountMenuOpen && (
          <div className="mb-2 space-y-1 rounded-xl border border-line bg-canvas p-1.5">
            {canAccessTab(user.role, "appearance") && (
              <button
                type="button"
                onClick={() => handleSelectTab("appearance")}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-light transition-colors hover:bg-hover-surface"
              >
                <AppearanceIcon className="h-4 w-4 text-light-muted" />
                <span>Settings &amp; Appearance</span>
              </button>
            )}
            {canAccessTab(user.role, "audit") && (
              <button
                type="button"
                onClick={() => handleSelectTab("audit")}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-light transition-colors hover:bg-hover-surface"
              >
                <AuditIcon className="h-4 w-4 text-light-muted" />
                <span>Audit Trail</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSignOutConfirmOpen(true)}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-rose-400 transition-colors hover:bg-rose-500/10"
            >
              <span>Sign Out</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setAccountMenuOpen((prev) => !prev)}
          aria-expanded={accountMenuOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-2.5 text-left transition-colors hover:border-signal/60"
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-light">
              {user.full_name}
            </p>
            <p className="truncate font-mono text-[10px] text-light-muted">
              {user.email}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-signal/30 bg-signal-soft px-2 py-0.5 font-mono text-[9px] font-semibold text-signal uppercase">
            {ROLE_LABELS[user.role]}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-svh bg-canvas text-light">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:block">
        <div className="sticky top-0 h-svh overflow-y-auto">
          {renderSidebarContent()}
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-ink/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-line bg-surface">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close workspace navigation"
              className="absolute right-3 top-3 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line bg-canvas text-light transition-colors hover:border-signal"
            >
              <MenuToggleIcon open={true} />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-line bg-surface/95 px-4 backdrop-blur-md sm:gap-4 sm:px-6 lg:px-7">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Open workspace navigation"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-canvas text-light transition-colors hover:border-signal lg:hidden"
            >
              <MenuToggleIcon open={sidebarOpen} />
            </button>

            <div className="min-w-0">
              <p className="hidden truncate font-mono text-[10px] tracking-widest text-light-muted uppercase sm:block">
                0906 Business Operations &bull; {ROLE_LABELS[user.role]}
              </p>
              <h1 className="truncate text-sm font-semibold tracking-tight text-light sm:text-lg">
                {TAB_LABELS[tab]}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <ThemeToggle className="hidden h-9 w-9 sm:inline-flex" />
            {canManageClients && tab !== "onboarding" && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                leftIcon={<PlusIcon className="h-3.5 w-3.5" />}
                onClick={() => handleSelectTab("onboarding")}
              >
                <span className="hidden sm:inline">New Client</span>
                <span className="sm:hidden">New</span>
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => setSignOutConfirmOpen(true)}
            >
              Sign Out
            </Button>
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-5 sm:px-6 lg:px-7 lg:py-6">
          {mfaMissing && tab !== "appearance" && (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-300 sm:flex-row sm:items-center sm:justify-between">
              <span>
                <strong>Security Recommended:</strong> Two-Factor Authentication
                (2FA) is not yet enabled on your account.
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleSelectTab("appearance")}
              >
                Set Up 2FA &rarr;
              </Button>
            </div>
          )}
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
          {bannerSuccess && (
            <div
              role="status"
              className="mb-6 flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300"
            >
              <span>{bannerSuccess}</span>
              <button
                type="button"
                onClick={() => setBannerSuccess(null)}
                className="font-mono underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {tab === "overview" && (
            <OverviewTab
              userRole={user.role}
              onNavigate={handleSelectTab}
              onError={handleError}
            />
          )}
          {tab === "inquiries" && canAccessTab(user.role, "inquiries") && (
            <InquiriesTab onError={handleError} />
          )}
          {tab === "support" && canAccessTab(user.role, "support") && (
            <LiveSupportTab onError={handleError} />
          )}
          {tab === "onboarding" && canAccessTab(user.role, "onboarding") && (
            <OnboardingTab onError={handleError} />
          )}
          {tab === "operations" && canAccessTab(user.role, "operations") && (
            <OperationsTab
              userRole={user.role}
              onError={handleError}
              onSuccess={handleSuccess}
            />
          )}
          {tab === "financials" && canAccessTab(user.role, "financials") && (
            <FinancialsTab onError={handleError} />
          )}
          {tab === "reports" && canAccessTab(user.role, "reports") && (
            <ReportsTab onError={handleError} />
          )}
          {tab === "marketing" && canAccessTab(user.role, "marketing") && (
            <MarketingTab onError={handleError} />
          )}
          {tab === "cms" && canAccessTab(user.role, "cms") && (
            <CmsTab onError={handleError} />
          )}
          {tab === "users" && canAccessTab(user.role, "users") && (
            <UsersTab currentUserRole={user.role} onError={handleError} />
          )}
          {tab === "approvals" && canAccessTab(user.role, "approvals") && (
            <ApprovalsTab
              userRole={user.role}
              onError={handleError}
              onSuccess={handleSuccess}
            />
          )}
          {tab === "audit" && canAccessTab(user.role, "audit") && (
            <AuditTab onError={handleError} />
          )}
          {tab === "appearance" && canAccessTab(user.role, "appearance") && (
            <AppearanceTab
              user={user}
              onError={handleError}
              onSuccess={handleSuccess}
            />
          )}
        </main>
      </div>

      <SessionTimeoutGuard />

      <ConfirmActionModal
        open={signOutConfirmOpen}
        onClose={() => setSignOutConfirmOpen(false)}
        onConfirm={handleLogout}
        title="Sign out of 0906 Portal?"
        description="Your active session will be closed and you will need to authenticate again to access the CRM."
        confirmLabel="Sign Out"
        tone="danger"
      />
    </div>
  );
}
