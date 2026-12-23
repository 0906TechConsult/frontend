"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface ScanCheck {
  label: string;
  category: "Security" | "Performance" | "SEO";
  passed: boolean;
  detail: string;
}

interface ScanResult {
  url: string;
  status_code: number;
  latency_ms: number;
  score: number;
  passed_count: number;
  total_checks: number;
  checks: ScanCheck[];
  recommendations: string[];
  scanned_at: string;
}

export function WebsiteScannerView() {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!url.trim()) {
      setError("Please enter a website URL (e.g. yourcompany.com).");
      return;
    }
    setScanning(true);
    try {
      const res = await fetch("/api/scanner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const json = (await res.json()) as ScanResult & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Could not scan that website.");
      }
      setResult(json);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not scan that website."
      );
    } finally {
      setScanning(false);
    }
  };

  const scoreTone =
    !result
      ? "text-light"
      : result.score >= 80
        ? "text-emerald-400"
        : result.score >= 50
          ? "text-amber-400"
          : "text-rose-400";

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-14 sm:px-6 lg:py-20">
      <header className="text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-signal">
          0906 Technologies &bull; Free Website Audit
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-light sm:text-4xl">
          Website &amp; Business Health Scanner
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-light-muted">
          Enter any live website URL to instantly check security headers,
          response speed, and search readiness — and see exactly what to improve.
        </p>
      </header>

      <form
        onSubmit={(e) => void handleScan(e)}
        className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:p-5"
      >
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://yourcompany.com"
          aria-label="Website URL to scan"
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-4 text-sm text-light placeholder:text-light-muted focus:border-signal focus:outline-none"
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={scanning}
          className="h-11 shrink-0"
        >
          {scanning ? "Scanning..." : "Run Free Scan"}
        </Button>
      </form>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-400"
        >
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Score Hero */}
          <section className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                Scan Result for {result.url}
              </p>
              <p className="mt-1 text-xs text-light-muted">
                {result.passed_count} of {result.total_checks} checks passed
                &bull; {result.latency_ms} ms response &bull; HTTP{" "}
                {result.status_code}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className={cn("text-4xl font-semibold", scoreTone)}>
                {result.score}
                <span className="text-lg text-light-muted">/100</span>
              </p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                Business Health Score
              </p>
            </div>
          </section>

          {/* Individual Checks */}
          <section className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold text-light">
                Security, Speed &amp; Search Checks
              </h2>
            </div>
            <div className="divide-y divide-line">
              {result.checks.map((c) => (
                <div
                  key={c.label}
                  className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-light">{c.label}</p>
                    <p className="mt-0.5 text-xs text-light-muted">{c.detail}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-light-muted">
                      {c.category}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                        c.passed
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                          : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                      )}
                    >
                      {c.passed ? "Passed" : "Needs Fix"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Conversion CTA */}
          <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-signal/30 bg-signal-soft/20 p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold text-light">
                Want 0906 Technologies to fix these issues for you?
              </h3>
              <p className="mt-1 text-xs text-light-muted">
                We upgrade security, speed, SEO, and ongoing 24/7 monitoring
                under a transparent monthly care plan.
              </p>
            </div>
            <ButtonLink href="/contact" variant="primary" size="sm">
              Request Upgrade Plan &rarr;
            </ButtonLink>
          </section>
        </div>
      )}

      <div className="text-center">
        <Link href="/" className="text-xs text-light-muted hover:text-light">
          &larr; Back to 0906 Technologies
        </Link>
      </div>
    </div>
  );
}
