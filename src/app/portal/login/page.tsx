"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type AuthMode = "signin" | "signup";
type SignupRole = "account_manager" | "support" | "staff";

const SIGNUP_ROLES: { value: SignupRole; label: string; description: string }[] =
  [
    {
      value: "account_manager",
      label: "Account Manager",
      description:
        "Manage client onboarding, inquiries, live support, reports, and email campaigns.",
    },
    {
      value: "support",
      label: "Customer Support",
      description:
        "Handle live support conversations and triage incoming client inquiries.",
    },
    {
      value: "staff",
      label: "Staff",
      description:
        "Collaborate on incoming inquiries and live support operations.",
    },
  ];

export default function PortalLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");

  // Sign In state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Create Account state
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [role, setRole] = useState<SignupRole>("account_manager");
  const [inviteCode, setInviteCode] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingBanner, setPendingBanner] = useState<{
    email: string;
    roleLabel: string;
    activated: boolean;
  } | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    if (nextMode === "signup") {
      setPendingBanner(null);
    }
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setPendingBanner(null);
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

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setPendingBanner(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: signupEmail.trim(),
          password: signupPassword,
          role,
          inviteCode: inviteCode.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        activated?: boolean;
        pendingApproval?: boolean;
        hasSession?: boolean;
      };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Unable to create account.");
        return;
      }

      if (data.hasSession) {
        router.push("/portal");
        router.refresh();
        return;
      }

      const roleLabel =
        SIGNUP_ROLES.find((r) => r.value === role)?.label ?? role;
      setPendingBanner({
        email: signupEmail.trim(),
        roleLabel,
        activated: Boolean(data.activated && !data.pendingApproval),
      });
      setEmail(signupEmail.trim());
      setFullName("");
      setSignupEmail("");
      setSignupPassword("");
      setInviteCode("");
      setMode("signin");
    } catch {
      setError("Unable to reach registration service.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedRoleInfo = SIGNUP_ROLES.find((r) => r.value === role);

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
            Enterprise RBAC
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-6 grid grid-cols-2 rounded-xl border border-line bg-canvas p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            onClick={() => switchMode("signin")}
            className={cn(
              "cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors",
              mode === "signin"
                ? "bg-surface text-light shadow-xs"
                : "text-light-muted hover:text-light"
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            onClick={() => switchMode("signup")}
            className={cn(
              "cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors",
              mode === "signup"
                ? "bg-surface text-light shadow-xs"
                : "text-light-muted hover:text-light"
            )}
          >
            Create Account
          </button>
        </div>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-light">
          {mode === "signin"
            ? "Partner & Staff Sign In"
            : "Request Portal Access"}
        </h1>
        <p className="mt-1.5 text-sm text-light-muted">
          {mode === "signin"
            ? "Authenticate with your 0906 Technologies account to access your role-based CRM workspace."
            : "Create a staff account. Use an Admin invite code for instant activation or submit for Administrator approval."}
        </p>

        {pendingBanner && (
          <div
            role="status"
            className={cn(
              "mt-5 rounded-xl border p-4 text-xs",
              pendingBanner.activated
                ? "border-emerald/40 bg-emerald/10 text-emerald"
                : "border-amber-400/40 bg-amber-500/10 text-amber-200"
            )}
          >
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider">
              {pendingBanner.activated
                ? "Account Activated"
                : "Account Created — Pending Admin Approval"}
            </p>
            <p className="mt-1.5 leading-relaxed text-light-muted">
              {pendingBanner.activated
                ? `Your ${pendingBanner.roleLabel} account (${pendingBanner.email}) is active. Sign in below to continue.`
                : `Your ${pendingBanner.roleLabel} account (${pendingBanner.email}) has been registered and is awaiting Administrator approval. You will be able to sign in once activated.`}
            </p>
          </div>
        )}

        {mode === "signin" ? (
          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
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
                placeholder="name@company.com"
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
        ) : (
          <form onSubmit={handleSignUp} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="signup-name"
                className="block text-sm font-medium text-light"
              >
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                minLength={2}
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Adaeze Okafor"
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-sm font-medium text-light"
              >
                Work email
              </label>
              <input
                id="signup-email"
                type="email"
                required
                autoComplete="email"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                placeholder="name@company.com"
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="block text-sm font-medium text-light"
              >
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={10}
                autoComplete="new-password"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
                placeholder="Minimum 10 characters"
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="signup-role"
                className="block text-sm font-medium text-light"
              >
                Role
              </label>
              <select
                id="signup-role"
                value={role}
                onChange={(e) => setRole(e.target.value as SignupRole)}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
              >
                {SIGNUP_ROLES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              {selectedRoleInfo && (
                <p className="mt-1.5 text-xs text-light-muted">
                  {selectedRoleInfo.description}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-invite-code"
                className="block text-sm font-medium text-light"
              >
                Staff Invite Code{" "}
                <span className="font-normal text-light-muted">(optional)</span>
              </label>
              <input
                id="signup-invite-code"
                type="text"
                autoComplete="off"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="e.g. STAFF-XXXX-XXXX"
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 font-mono text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-light-muted">
                {inviteCode.trim()
                  ? "Valid invite codes activate your account immediately."
                  : "Leave blank to submit your account for Admin approval."}
              </p>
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
              {submitting ? "Creating account..." : "Create Account →"}
            </Button>
          </form>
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
