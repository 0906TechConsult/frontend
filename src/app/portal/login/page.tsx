"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type AuthMode = "signin" | "signup" | "forgot" | "reset" | "verify_otp";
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
  const [needsSetup, setNeedsSetup] = useState(false);

  // Sign In state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState("");

  // Create Account state
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [role, setRole] = useState<SignupRole>("account_manager");
  const [inviteCode, setInviteCode] = useState("");

  // OTP / Password Reset state
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingBanner, setPendingBanner] = useState<{
    email: string;
    roleLabel: string;
    activated: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;
    async function checkSetup() {
      const isTimeout =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("reason") === "timeout";
      try {
        const res = await fetch("/api/auth/setup", { cache: "no-store" });
        const json = (await res.json()) as { needs_setup?: boolean };
        if (active && json.needs_setup) {
          setNeedsSetup(true);
        }
      } catch {
        // Ignore if backend is momentarily offline
      }
      if (active && isTimeout) {
        setInfoMessage(
          "Your session timed out due to inactivity. Please sign in again."
        );
      }
    }
    void checkSetup();
    return () => {
      active = false;
    };
  }, []);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setInfoMessage(null);
    setPendingBanner(null);
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mfaCode.trim()
            ? { email: email.trim(), password, mfa_code: mfaCode.trim() }
            : { email: email.trim(), password }
        ),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        code?: string;
      };
      if (!res.ok || !data.ok) {
        if (
          data.code === "MFA_REQUIRED" ||
          data.error?.toLowerCase().includes("two-factor")
        ) {
          setMfaRequired(true);
          setInfoMessage(
            "Enter the 6-digit code from your authenticator app (or a backup recovery code)."
          );
          return;
        }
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
      const cleanEmail = signupEmail.trim().toLowerCase();
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: cleanEmail,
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
      };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Unable to create account.");
        return;
      }

      if (data.activated) {
        router.push("/portal");
        router.refresh();
        return;
      }

      const selectedRole = SIGNUP_ROLES.find((r) => r.value === role);
      setPendingBanner({
        email: cleanEmail,
        roleLabel: selectedRole?.label ?? role,
        activated: false,
      });
      setRecoveryEmail(cleanEmail);
      setOtpCode("");
      setMode("verify_otp");
    } catch {
      setError("Unable to reach registration service.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEmailOTP = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: recoveryEmail.trim().toLowerCase(),
          code: otpCode.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Invalid verification code.");
        return;
      }
      setInfoMessage(
        "Email verified. Your account is now awaiting administrator approval—you will receive an email once activated."
      );
      setOtpCode("");
    } catch {
      setError("Unable to verify code right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestResetOTP = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      const cleanEmail = recoveryEmail.trim().toLowerCase();
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Unable to send reset code.");
        return;
      }
      setInfoMessage(
        data.message ??
          "If an account exists for that email, a 6-digit reset code has been sent."
      );
      setOtpCode("");
      setNewPassword("");
      setMode("reset");
    } catch {
      setError("Unable to reach authentication service.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: recoveryEmail.trim().toLowerCase(),
          code: otpCode.trim(),
          newPassword,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Unable to reset password.");
        return;
      }
      setEmail(recoveryEmail.trim().toLowerCase());
      setPassword("");
      setMode("signin");
      setInfoMessage("Password updated successfully. Please sign in.");
    } catch {
      setError("Unable to reset password right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedRoleInfo = SIGNUP_ROLES.find((r) => r.value === role);

  return (
    <main
      id="main-content"
      className="min-h-svh w-full bg-surface text-light lg:grid lg:grid-cols-12"
    >
      {/* Left Panel: Auth Form */}
      <div className="flex min-h-svh flex-col justify-between bg-canvas bg-crosshair-grid px-6 py-8 sm:px-12 lg:col-span-6 lg:px-16 lg:py-10 xl:px-24">
        <div className="mx-auto my-auto w-full max-w-lg py-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-contrast-bg font-mono text-[11px] font-bold text-contrast-text">
              0906
            </span>
            <span className="font-mono text-xs font-semibold tracking-widest text-light">
              0906 TECHNOLOGIES
            </span>
          </div>
          <span className="rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-signal">
            Team Portal
          </span>
        </div>

        {/* Mode Switcher (Sign In / Create Account) */}
        {(mode === "signin" || mode === "signup") && (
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
                "cursor-pointer rounded-lg py-2 text-xs font-semibold transition-colors",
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
                "cursor-pointer rounded-lg py-2 text-xs font-semibold transition-colors",
                mode === "signup"
                  ? "bg-surface text-light shadow-xs"
                  : "text-light-muted hover:text-light"
              )}
            >
              Create Account
            </button>
          </div>
        )}

        {infoMessage && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-emerald/30 bg-emerald/10 p-3.5 text-xs leading-relaxed text-emerald"
          >
            {infoMessage}
          </div>
        )}

        {mode === "signin" && (
          <>
            <h1 className="mt-6 text-2xl font-semibold tracking-tight text-light">
              Team &amp; Partner Sign In
            </h1>
            <p className="mt-1.5 text-sm text-light-muted">
              Sign in with your 0906 Technologies credentials to access your
              workspace.
            </p>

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
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="portal-password"
                    className="block text-sm font-medium text-light"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryEmail(email);
                      switchMode("forgot");
                    }}
                    className="cursor-pointer font-mono text-[11px] text-signal hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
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

              {mfaRequired && (
                <div>
                  <label
                    htmlFor="portal-mfa-code"
                    className="block text-xs font-medium text-light"
                  >
                    Authenticator or Recovery Code
                  </label>
                  <input
                    id="portal-mfa-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="123456 or ABCD-EFGH"
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-signal bg-canvas px-3.5 py-2 font-mono text-sm tracking-widest text-light focus:border-signal focus:outline-none"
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
                {submitting ? "Signing in..." : "Sign In to CRM →"}
              </Button>
            </form>
          </>
        )}

        {mode === "signup" && (
          <>
            <h1 className="mt-6 text-2xl font-semibold tracking-tight text-light">
              Create Staff Account
            </h1>
            <p className="mt-1.5 text-sm text-light-muted">
              Register with an Admin invite code for instant access, or verify
              your email for administrator approval.
            </p>

            <form onSubmit={handleSignUp} className="mt-5 space-y-4">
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
                  placeholder="Jane Doe"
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
                  Password (min 10 characters)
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
                  Requested Role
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
                  htmlFor="signup-invite"
                  className="block text-sm font-medium text-light"
                >
                  Admin Invite Code{" "}
                  <span className="font-normal text-light-muted">
                    (optional — activates immediately)
                  </span>
                </label>
                <input
                  id="signup-invite"
                  type="text"
                  autoComplete="off"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Paste invite code if provided"
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 font-mono text-xs text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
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
                {submitting ? "Creating account..." : "Create Account →"}
              </Button>
            </form>
          </>
        )}

        {mode === "verify_otp" && (
          <>
            <h1 className="mt-6 text-2xl font-semibold tracking-tight text-light">
              Verify Your Email
            </h1>
            <p className="mt-1.5 text-sm text-light-muted">
              We sent a 6-digit verification code to{" "}
              <strong className="text-light">{recoveryEmail}</strong>.
              {pendingBanner && (
                <>
                  {" "}
                  Once verified, an Administrator will activate your{" "}
                  <strong className="text-light">
                    {pendingBanner.roleLabel}
                  </strong>{" "}
                  access.
                </>
              )}
            </p>

            <form onSubmit={handleVerifyEmailOTP} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="verify-otp"
                  className="block text-sm font-medium text-light"
                >
                  6-Digit Verification Code
                </label>
                <input
                  id="verify-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="000000"
                  className="mt-1.5 block min-h-12 w-full rounded-xl border border-line-strong bg-canvas px-4 py-2 text-center font-mono text-lg tracking-[0.4em] text-light focus:border-signal focus:outline-none"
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
                {submitting ? "Verifying..." : "Verify Email Code"}
              </Button>
            </form>

            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="mt-4 w-full cursor-pointer text-center font-mono text-xs text-light-muted hover:text-light"
            >
              &larr; Back to Sign In
            </button>
          </>
        )}

        {mode === "forgot" && (
          <>
            <h1 className="mt-6 text-2xl font-semibold tracking-tight text-light">
              Reset Password
            </h1>
            <p className="mt-1.5 text-sm text-light-muted">
              Enter your work email and we will send a 6-digit OTP code to reset
              your password.
            </p>

            <form onSubmit={handleRequestResetOTP} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-sm font-medium text-light"
                >
                  Work email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
                />
              </div>

              {mfaRequired && (
                <div>
                  <label
                    htmlFor="portal-mfa-code"
                    className="block text-xs font-medium text-light"
                  >
                    Authenticator or Recovery Code
                  </label>
                  <input
                    id="portal-mfa-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="123456 or ABCD-EFGH"
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-signal bg-canvas px-3.5 py-2 font-mono text-sm tracking-widest text-light focus:border-signal focus:outline-none"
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
                {submitting ? "Sending OTP..." : "Send 6-Digit Reset Code"}
              </Button>
            </form>

            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="mt-4 w-full cursor-pointer text-center font-mono text-xs text-light-muted hover:text-light"
            >
              &larr; Back to Sign In
            </button>
          </>
        )}

        {mode === "reset" && (
          <>
            <h1 className="mt-6 text-2xl font-semibold tracking-tight text-light">
              Enter Reset OTP
            </h1>
            <p className="mt-1.5 text-sm text-light-muted">
              Enter the 6-digit code sent to{" "}
              <strong className="text-light">{recoveryEmail}</strong> and choose
              a new password.
            </p>

            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reset-otp"
                  className="block text-sm font-medium text-light"
                >
                  6-Digit Reset Code
                </label>
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="000000"
                  className="mt-1.5 block min-h-12 w-full rounded-xl border border-line-strong bg-canvas px-4 py-2 text-center font-mono text-lg tracking-[0.4em] text-light focus:border-signal focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reset-new-pw"
                  className="block text-sm font-medium text-light"
                >
                  New Password (min 10 characters)
                </label>
                <input
                  id="reset-new-pw"
                  type="password"
                  required
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 10 characters"
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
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
                {submitting ? "Updating..." : "Reset Password →"}
              </Button>
            </form>

            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="mt-4 w-full cursor-pointer text-center font-mono text-xs text-light-muted hover:text-light"
            >
              &larr; Back to Sign In
            </button>
          </>
        )}

        </div>
        <div className="mx-auto flex w-full max-w-lg items-center justify-between border-t border-line pt-5 text-xs text-light-muted">
          <span className="font-mono text-[11px] uppercase tracking-wider">
            &copy; 2026 0906 Technologies
          </span>
          {needsSetup ? (
            <Link
              href="/portal/setup"
              className="font-mono text-[11px] font-semibold text-signal hover:underline"
            >
              Initialize Super Admin &rarr;
            </Link>
          ) : (
            <span className="font-mono text-[11px] text-light-muted">
              CAC BN 10046051
            </span>
          )}
        </div>
      </div>

      {/* Right Panel: Full-Bleed Architectural Panel */}
      <div className="relative hidden min-h-svh overflow-hidden bg-[#0B0F19] lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-14 xl:p-20">
        <Image
          src="/images/cloud-infrastructure.jpg"
          alt="0906 Technologies cloud infrastructure"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-[#0B0F19] via-[#0B0F19]/60 to-[#0B0F19]/35"
        />

        <div className="relative z-10 flex items-center justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/75">
            0906 Technologies &bull; Internal Operations
          </p>
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
        </div>

        <div className="relative z-10 max-w-lg">
          <h2 className="text-4xl font-semibold leading-[1.08] tracking-tight text-white xl:text-5xl">
            Enterprise software, engineered for reliability.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-white/75">
            Centralized operations for client delivery, platform monitoring,
            retainer governance, and executive approvals.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/15 pt-6">
            <div>
              <p className="text-xl font-semibold text-white">24/7</p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-white/60">
                Live Monitoring
              </p>
            </div>
            <div>
              <p className="text-xl font-semibold text-white">Dual</p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-white/60">
                Executive Review
              </p>
            </div>
            <div>
              <p className="text-xl font-semibold text-white">100%</p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-white/60">
                Verified Records
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 font-mono text-[11px] uppercase tracking-widest text-white/60">
          <span>Lagos &bull; Global Remote</span>
          <span>Secured Access</span>
        </div>
      </div>
    </main>
  );
}
