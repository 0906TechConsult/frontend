"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

export interface CookieConsentState {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export const CONSENT_STORAGE_KEY = "0906_cookie_consent_v1";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function pushConsentMode(state: CookieConsentState) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      analytics_storage: state.analytics ? "granted" : "denied",
      ad_storage: state.marketing ? "granted" : "denied",
      ad_user_data: state.marketing ? "granted" : "denied",
      ad_personalization: state.marketing ? "granted" : "denied",
    });
  }
  window.dispatchEvent(
    new CustomEvent<CookieConsentState>("0906:consent-updated", {
      detail: state,
    })
  );
}

export function CookieConsentBanner() {
  const pathname = usePathname();
  const isInternalPortal =
    pathname?.startsWith("/portal") || pathname?.startsWith("/client-portal");
  const [visible, setVisible] = useState(false);
  const [managing, setManaging] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
        if (!saved) {
          setVisible(true);
          return;
        }
        const parsed = JSON.parse(saved) as CookieConsentState;
        pushConsentMode(parsed);
      } catch {
        setVisible(true);
      }
    });
  }, []);

  const save = (nextAnalytics: boolean, nextMarketing: boolean) => {
    const state: CookieConsentState = {
      essential: true,
      analytics: nextAnalytics,
      marketing: nextMarketing,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage restrictions
    }
    pushConsentMode(state);
    setManaging(false);
    setVisible(false);
  };

  if (isInternalPortal || !visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border border-line bg-surface/95 p-5 shadow-xl backdrop-blur-md sm:inset-x-6 sm:bottom-5"
    >
      <div className="flex flex-col gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-signal">
            Privacy &amp; Cookie Consent
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-light-muted">
            We use essential cookies to keep this site secure and functional.
            With your permission, we also enable analytics and marketing cookies
            to measure campaigns and improve your experience. See our{" "}
            <Link href="/privacy" className="text-light underline hover:text-signal">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="text-light underline hover:text-signal">
              Terms
            </Link>
            .
          </p>
        </div>

        {managing && (
          <div className="space-y-2.5 rounded-xl border border-line bg-canvas p-3.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-light">Essential Cookies</p>
                <p className="text-[11px] text-light-muted">
                  Required for security, authentication, and forms.
                </p>
              </div>
              <span className="font-mono text-[10px] uppercase text-emerald-400">
                Always On
              </span>
            </div>
            <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-line pt-2.5">
              <div>
                <p className="font-semibold text-light">Analytics (GA4)</p>
                <p className="text-[11px] text-light-muted">
                  Helps us understand page performance and visitor journeys.
                </p>
              </div>
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="h-4 w-4 accent-signal"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-line pt-2.5">
              <div>
                <p className="font-semibold text-light">Marketing &amp; Ads</p>
                <p className="text-[11px] text-light-muted">
                  Enables Google Ads &amp; Meta Pixel conversion tracking.
                </p>
              </div>
              <input
                type="checkbox"
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
                className="h-4 w-4 accent-signal"
              />
            </label>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="w-full justify-center sm:w-auto"
              onClick={() => save(false, false)}
            >
              Reject All
            </Button>
            {managing ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full justify-center sm:w-auto"
                onClick={() => save(analytics, marketing)}
              >
                Save Choices
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full justify-center sm:w-auto"
                onClick={() => setManaging(true)}
              >
                Manage
              </Button>
            )}
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="w-full justify-center sm:w-auto"
            onClick={() => save(true, true)}
          >
            Accept All
          </Button>
        </div>
      </div>
    </div>
  );
}
