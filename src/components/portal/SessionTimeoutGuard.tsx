"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

const DEFAULT_IDLE_MINUTES = 15;

function getIdleTimeoutMs(): number {
  try {
    const raw = window.localStorage.getItem("0906_idle_timeout_minutes");
    const parsed = raw ? Number(raw) : DEFAULT_IDLE_MINUTES;
    if (Number.isFinite(parsed) && parsed >= 5 && parsed <= 120) {
      return parsed * 60 * 1000;
    }
  } catch {
    // Fallback to default
  }
  return DEFAULT_IDLE_MINUTES * 60 * 1000;
}

export function SessionTimeoutGuard() {
  const [warningOpen, setWarningOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [extending, setExtending] = useState(false);

  const lastActivityRef = useRef<number>(0);
  const loggedOutRef = useRef(false);

  const performTimeoutLogout = useCallback(async () => {
    if (loggedOutRef.current) return;
    loggedOutRef.current = true;
    setLoggingOut(true);
    setWarningOpen(false);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Proceed to login redirect regardless
    }
    window.location.replace("/portal/login?reason=timeout");
  }, []);

  const resetActivity = useCallback(() => {
    if (warningOpen || loggedOutRef.current) return;
    lastActivityRef.current = Date.now();
  }, [warningOpen]);

  useEffect(() => {
    lastActivityRef.current = Date.now();
    const events: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
      "mousemove",
    ];
    events.forEach((ev) =>
      window.addEventListener(ev, resetActivity, { passive: true })
    );

    const interval = window.setInterval(() => {
      if (loggedOutRef.current) return;
      const idleLogoutMs = getIdleTimeoutMs();
      const idleWarningMs = Math.max(60 * 1000, idleLogoutMs - 60 * 1000);
      const idleMs = Date.now() - lastActivityRef.current;

      if (idleMs >= idleLogoutMs) {
        void performTimeoutLogout();
        return;
      }

      if (idleMs >= idleWarningMs) {
        setWarningOpen(true);
        setSecondsLeft(
          Math.max(1, Math.ceil((idleLogoutMs - idleMs) / 1000))
        );
      }
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetActivity));
      window.clearInterval(interval);
    };
  }, [resetActivity, performTimeoutLogout]);

  const handleStaySignedIn = async () => {
    setExtending(true);
    try {
      const res = await fetch("/api/auth/refresh", { method: "POST" });
      if (!res.ok) {
        await performTimeoutLogout();
        return;
      }
      lastActivityRef.current = Date.now();
      setWarningOpen(false);
    } catch {
      await performTimeoutLogout();
    } finally {
      setExtending(false);
    }
  };

  if (loggingOut) {
    return (
      <div
        role="status"
        aria-live="assertive"
        className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-canvas px-4 text-center"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-contrast-bg font-mono text-xs font-bold text-contrast-text">
          0906
        </span>
        <p className="mt-4 text-sm font-semibold text-light">
          Session expired due to inactivity
        </p>
        <p className="mt-1 font-mono text-xs text-light-muted">
          Signing out and redirecting to portal login...
        </p>
      </div>
    );
  }

  if (!warningOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-timeout-title"
      className="fixed inset-0 z-100 flex items-center justify-center bg-canvas/90 p-4 backdrop-blur-md"
    >
      <div className="panel-fade-in w-full max-w-md rounded-2xl border border-line-strong bg-surface p-6 shadow-xl sm:p-7">
        <p className="font-mono text-[10px] font-semibold tracking-widest text-signal uppercase">
          Session Security
        </p>
        <h2
          id="session-timeout-title"
          className="mt-1 text-lg font-semibold tracking-tight text-light"
        >
          Your session is about to expire
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-light-muted sm:text-sm">
          For your security, inactive CRM sessions automatically sign out after
          15 minutes.
        </p>

        <div className="mt-5 rounded-xl border border-line bg-canvas p-4 text-center">
          <p className="font-mono text-[10px] tracking-widest text-light-muted uppercase">
            Automatic Sign Out In
          </p>
          <p className="mt-1 font-mono text-3xl font-bold text-signal">
            {secondsLeft}s
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void performTimeoutLogout()}
          >
            Sign Out Now
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={extending}
            onClick={() => void handleStaySignedIn()}
          >
            {extending ? "Refreshing..." : "Stay Signed In"}
          </Button>
        </div>
      </div>
    </div>
  );
}
