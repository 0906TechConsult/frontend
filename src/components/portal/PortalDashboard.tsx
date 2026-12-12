"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { AuthUser } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { AppearanceTab } from "./AppearanceTab";
import { AuditTab } from "./AuditTab";
import { CmsTab } from "./CmsTab";
import { InquiriesTab } from "./InquiriesTab";
import { MarketingTab } from "./MarketingTab";
import { OnboardingTab } from "./OnboardingTab";
import { UsersTab } from "./UsersTab";

type PortalTab =
  | "inquiries"
  | "onboarding"
  | "marketing"
  | "cms"
  | "users"
  | "audit"
  | "appearance";

const TABS: { id: PortalTab; label: string; adminOnly?: boolean }[] = [
  { id: "inquiries", label: "Inquiries" },
  { id: "onboarding", label: "Client Onboarding", adminOnly: true },
  { id: "marketing", label: "Email Marketing", adminOnly: true },
  { id: "cms", label: "CMS Content", adminOnly: true },
  { id: "users", label: "Users & Subscribers", adminOnly: true },
  { id: "audit", label: "Audit Logs" },
  { id: "appearance", label: "Appearance" },
];

export function PortalDashboard({ user }: { user: AuthUser }) {
  const router = useRouter();
  const isAdmin = user.role === "admin";

  const [tab, setTab] = useState<PortalTab>("inquiries");
  const [bannerError, setBannerError] = useState<string | null>(null);

  const handleError = useCallback((msg: string) => {
    setBannerError(msg);
  }, []);

  const handleTabChange = (nextTab: PortalTab) => {
    setBannerError(null);
    setTab(nextTab);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/portal/login");
    router.refresh();
  };

  return (
    <div className="min-h-svh bg-canvas text-light">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-contrast-bg font-mono text-[11px] font-bold text-contrast-text">
                0906
              </span>
              <span className="font-mono text-xs font-semibold tracking-widest text-light">
                ENTERPRISE PORTAL
              </span>
            </Link>
            <span className="rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-signal">
              {user.role}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-light-muted sm:inline">
              Signed in as{" "}
              <strong className="text-light">{user.full_name}</strong> (
              {user.email})
            </span>
            <Link
              href="/"
              className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-light-muted hover:border-signal hover:text-light"
            >
              Public Site
            </Link>
            <Button onClick={handleLogout} variant="outline" size="sm">
              Sign Out
            </Button>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8">
          {TABS.filter((t) => !t.adminOnly || isAdmin).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleTabChange(t.id)}
              className={cn(
                "cursor-pointer rounded-lg px-3.5 py-1.5 font-mono text-xs font-medium whitespace-nowrap transition-colors",
                tab === t.id
                  ? "bg-contrast-bg text-contrast-text"
                  : "text-light-muted hover:bg-hover-surface hover:text-light"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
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
  );
}
