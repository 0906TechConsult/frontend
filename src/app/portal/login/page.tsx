"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export default function PortalLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Invalid credentials.");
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
              PORTAL
            </span>
          </Link>
          <span className="rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-signal">
            RBAC Auth
          </span>
        </div>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-light">
          Partner &amp; Staff Sign In
        </h1>
        <p className="mt-1.5 text-sm text-light-muted">
          Authenticate with your 0906 Technologies account to manage inquiries,
          CMS content, and audit trails.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="portal-email"
              className="block text-sm font-medium text-light"
            >
              Work email
            </label>
            <input
              id="portal-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@0906tech.com"
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="portal-password"
              className="block text-sm font-medium text-light"
            >
              Password
            </label>
            <input
              id="portal-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
            />
          </div>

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
            {submitting ? "Signing in..." : "Sign In →"}
          </Button>
        </form>

        {process.env.NODE_ENV !== "production" && (
          <div className="mt-6 rounded-xl border border-signal/30 bg-signal-soft p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-signal uppercase">
                Dev Test Account
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@0906tech.com");
                  setPassword("ChangeMeInProduction123!");
                }}
                className="cursor-pointer rounded-full border border-signal/40 bg-canvas px-3 py-1 font-mono text-[11px] font-semibold text-signal transition-colors hover:bg-signal hover:text-white"
              >
                Fill Credentials
              </button>
            </div>
            <div className="mt-2 space-y-0.5 font-mono text-xs text-light-muted">
              <p>
                Email: <span className="text-light">admin@0906tech.com</span>
              </p>
              <p>
                Password:{" "}
                <span className="text-light">ChangeMeInProduction123!</span>
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 border-t border-line pt-4 text-center">
          <Link
            href="/"
            className="font-mono text-xs text-light-muted hover:text-signal"
          >
            &larr; Return to public site
          </Link>
        </div>
      </div>
    </main>
  );
}
