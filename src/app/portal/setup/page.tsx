"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

export default function SuperAdminSetupPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [setupKeyRequired, setSetupKeyRequired] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const res = await fetch("/api/auth/setup", { cache: "no-store" });
        const json = (await res.json()) as {
          ok?: boolean;
          needs_setup?: boolean;
          setup_key_required?: boolean;
        };
        if (!active) return;
        setNeedsSetup(Boolean(json.needs_setup));
        setSetupKeyRequired(Boolean(json.setup_key_required));
      } catch {
        if (active) setNeedsSetup(false);
      } finally {
        if (active) setChecking(false);
      }
    }
    void check();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          setupKey: setupKey.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Unable to initialize Super Admin.");
        return;
      }
      router.push("/portal");
      router.refresh();
    } catch {
      setError("Unable to reach authentication service.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      id="main-content"
      className="flex min-h-svh flex-col items-center justify-center bg-canvas bg-crosshair-grid px-4 py-12 text-light"
    >
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-7 shadow-sm sm:p-9">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-contrast-bg font-mono text-[11px] font-bold text-contrast-text">
              0906
            </span>
            <span className="font-mono text-xs font-semibold tracking-widest text-light">
              GOVERNANCE
            </span>
          </Link>
          <span className="rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-signal">
            Super Admin Setup
          </span>
        </div>

        {checking ? (
          <p className="mt-8 text-center text-sm text-light-muted">
            Checking governance initialization status...
          </p>
        ) : !needsSetup ? (
          <div className="mt-6 space-y-4">
            <h1 className="text-xl font-semibold text-light">
              Super Admin Already Initialized
            </h1>
            <p className="text-sm leading-relaxed text-light-muted">
              This portal already has an active Super Admin governance account.
              New Admin accounts must be provisioned from{" "}
              <strong className="text-light">Team &amp; Access</strong> inside
              the portal.
            </p>
            <Link
              href="/portal/login"
              className="inline-flex w-full items-center justify-center rounded-xl bg-signal px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Go to Portal Sign In &rarr;
            </Link>
          </div>
        ) : (
          <>
            <h1 className="mt-6 text-2xl font-semibold tracking-tight text-light">
              Initialize Super Admin
            </h1>
            <p className="mt-1.5 text-sm text-light-muted">
              Create the primary governance account for 0906 Technologies. This
              setup locks permanently once completed.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="sa-name"
                  className="block text-sm font-medium text-light"
                >
                  Full name
                </label>
                <input
                  id="sa-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Executive Name"
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sa-email"
                  className="block text-sm font-medium text-light"
                >
                  Work email
                </label>
                <input
                  id="sa-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="founder@company.com"
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sa-password"
                  className="block text-sm font-medium text-light"
                >
                  Password (min 10 characters)
                </label>
                <input
                  id="sa-password"
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Strong passphrase"
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
                />
              </div>

              {setupKeyRequired && (
                <div>
                  <label
                    htmlFor="sa-key"
                    className="block text-sm font-medium text-light"
                  >
                    Super Admin Setup Key
                  </label>
                  <input
                    id="sa-key"
                    type="password"
                    required
                    value={setupKey}
                    onChange={(e) => setSetupKey(e.target.value)}
                    placeholder="Configured SUPER_ADMIN_SETUP_KEY"
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
                  />
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting}
                className="w-full"
              >
                {submitting
                  ? "Initializing..."
                  : "Create Super Admin & Sign In"}
              </Button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
