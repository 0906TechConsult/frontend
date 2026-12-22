"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { PortalModal } from "./PortalModal";

const IDLE_WARNING_MS = 14 * 60 * 1000; // 14 minutes idle -> show 60s countdown
const IDLE_LOGOUT_MS = 15 * 60 * 1000; // 15 minutes idle -> auto sign out

export function SessionTimeoutGuard() {
  const router = useRouter();
  const [warningOpen, setWarningOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [extending, setExtending] = useState(false);

  const lastActivityRef = useRef<number>(0);
  const loggedOutRef = useRef(false);

  const performTimeoutLogout = useCallback(async () => {
    if (loggedOutRef.current) return;
    loggedOutRef.current = true;
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Proceed to login redirect regardless
    }
    router.push("/portal/login?reason=timeout");
    router.refresh();
  }, [router]);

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
      const idleMs = Date.now() - lastActivityRef.current;

      if (idleMs >= IDLE_LOGOUT_MS) {
        void performTimeoutLogout();
        return;
      }

      if (idleMs >= IDLE_WARNING_MS) {
        setWarningOpen(true);
        setSecondsLeft(
          Math.max(1, Math.ceil((IDLE_LOGOUT_MS - idleMs) / 1000))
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

  return (
    <PortalModal
      open={warningOpen}
      onClose={() => void handleStaySignedIn()}
      eyebrow="Session Security"
      title="Your session is about to expire"
      description="For your security, inactive CRM sessions automatically sign out after 15 minutes."
    >
      <div className="rounded-xl border border-line bg-canvas p-4 text-center">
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
    </PortalModal>
  );
}
