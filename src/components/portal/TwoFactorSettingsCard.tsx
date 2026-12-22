"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

export function TwoFactorSettingsCard() {
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [secret, setSecret] = useState("");
  const [otpAuthUri, setOtpAuthUri] = useState("");
  const [code, setCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [disabling, setDisabling] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/mfa/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { ok?: boolean; data?: { mfa_enabled?: boolean } } | null) => {
        if (active && json?.ok) {
          setEnabled(Boolean(json.data?.mfa_enabled));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStartEnroll = async () => {
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/mfa/enroll", { method: "POST" });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        data?: { secret: string; otpauth_uri: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "Unable to start 2FA setup.");
      }
      setSecret(json.data.secret);
      setOtpAuthUri(json.data.otpauth_uri);
      setRecoveryCodes([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start 2FA setup.");
    } finally {
      setBusy(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/mfa/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret, code: code.trim() }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        data?: { mfa_enabled: boolean; recovery_codes?: string[] };
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Invalid 6-digit code.");
      }
      setEnabled(true);
      setSecret("");
      setOtpAuthUri("");
      setCode("");
      setRecoveryCodes(json.data?.recovery_codes ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/mfa/disable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Invalid 6-digit code.");
      }
      setEnabled(false);
      setDisabling(false);
      setCode("");
      setRecoveryCodes([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to disable 2FA.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <h3 className="text-sm font-semibold text-light">
            Two-Factor Authentication (2FA / Authenticator App)
          </h3>
          <p className="mt-0.5 text-xs text-light-muted">
            Protect your account with Google Authenticator, Authy, or 1Password
            plus 8 single-use backup recovery codes.
          </p>
        </div>
        <span
          className={
            enabled
              ? "rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-emerald-400"
              : "rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-amber-400"
          }
        >
          {loading ? "Checking..." : enabled ? "2FA Enabled" : "Not Enabled"}
        </span>
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
          {error}
        </p>
      )}

      {recoveryCodes.length > 0 && (
        <div className="mt-4 space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-xs font-semibold text-emerald-300">
            Save these 8 one-time recovery codes now — they will not be shown
            again:
          </p>
          <div className="grid grid-cols-2 gap-2 font-mono text-xs text-light sm:grid-cols-4">
            {recoveryCodes.map((c) => (
              <div
                key={c}
                className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-center"
              >
                {c}
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              void navigator.clipboard.writeText(recoveryCodes.join("\n"));
              setCopied(true);
            }}
          >
            {copied ? "Copied Codes" : "Copy All Codes"}
          </Button>
        </div>
      )}

      {!enabled && !secret && (
        <div className="mt-4">
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={busy || loading}
            onClick={() => void handleStartEnroll()}
          >
            {busy ? "Generating..." : "Set Up Authenticator App"}
          </Button>
        </div>
      )}

      {!enabled && secret && (
        <form onSubmit={(e) => void handleConfirm(e)} className="mt-4 space-y-4">
          <div className="rounded-xl border border-line bg-canvas p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
              Manual Setup Key (Base32)
            </p>
            <p className="mt-1 break-all font-mono text-sm font-semibold text-signal">
              {secret}
            </p>
            {otpAuthUri && (
              <a
                href={otpAuthUri}
                className="mt-2 inline-block text-xs text-light underline hover:text-signal"
              >
                Open in Authenticator App &rarr;
              </a>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter 6-digit code"
              className="w-44 rounded-xl border border-line bg-canvas px-3 py-2 font-mono text-sm tracking-widest text-light focus:border-signal focus:outline-none"
            />
            <Button type="submit" variant="primary" size="sm" disabled={busy}>
              {busy ? "Verifying..." : "Confirm & Enable 2FA"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setSecret("");
                setOtpAuthUri("");
                setCode("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {enabled && !disabling && (
        <div className="mt-4">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setDisabling(true)}
          >
            Disable 2FA
          </Button>
        </div>
      )}

      {enabled && disabling && (
        <form
          onSubmit={(e) => void handleDisable(e)}
          className="mt-4 flex flex-wrap items-center gap-3"
        >
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="6-digit code"
            className="w-40 rounded-xl border border-line bg-canvas px-3 py-2 font-mono text-sm tracking-widest text-light focus:border-signal focus:outline-none"
          />
          <Button type="submit" variant="primary" size="sm" disabled={busy}>
            {busy ? "Disabling..." : "Confirm Disable"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setDisabling(false);
              setCode("");
            }}
          >
            Cancel
          </Button>
        </form>
      )}
    </section>
  );
}
