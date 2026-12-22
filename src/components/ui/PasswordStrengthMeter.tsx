"use client";

import { cn } from "@/lib/cn";

export interface PasswordCheckResult {
  score: number; // 0..5
  label: string;
  strong: boolean;
  checks: {
    length: boolean;
    upper: boolean;
    lower: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordCheckResult {
  const checks = {
    length: password.length >= 12,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  let label = "Too Weak";
  if (score >= 5) label = "Strong";
  else if (score === 4) label = "Good";
  else if (score === 3) label = "Fair";
  else if (score >= 1) label = "Weak";

  return {
    score,
    label,
    strong: score >= 4 && checks.length,
    checks,
  };
}

export function PasswordStrengthMeter({ password }: { password: string }) {
  const res = evaluatePasswordStrength(password);
  const barColors = [
    "bg-rose-500",
    "bg-rose-500",
    "bg-amber-500",
    "bg-sky-500",
    "bg-emerald-500",
    "bg-emerald-400",
  ];
  const color = barColors[res.score] ?? "bg-rose-500";

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2 rounded-xl border border-line bg-canvas p-3">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-mono uppercase tracking-wider text-light-muted">
          Password Strength
        </span>
        <span
          className={cn(
            "font-semibold",
            res.score >= 4
              ? "text-emerald-400"
              : res.score === 3
                ? "text-amber-400"
                : "text-rose-400"
          )}
        >
          {res.label}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className={cn(
              "h-1.5 rounded-full transition-colors",
              step <= res.score ? color : "bg-line"
            )}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-1 text-[10px] text-light-muted">
        <li className={cn(res.checks.length && "text-emerald-400")}>
          {res.checks.length ? "✓" : "○"} 12+ characters
        </li>
        <li className={cn(res.checks.upper && "text-emerald-400")}>
          {res.checks.upper ? "✓" : "○"} Uppercase (A–Z)
        </li>
        <li className={cn(res.checks.lower && "text-emerald-400")}>
          {res.checks.lower ? "✓" : "○"} Lowercase (a–z)
        </li>
        <li className={cn(res.checks.number && "text-emerald-400")}>
          {res.checks.number ? "✓" : "○"} Number (0–9)
        </li>
        <li className={cn(res.checks.symbol && "text-emerald-400")}>
          {res.checks.symbol ? "✓" : "○"} Symbol (!@#$...)
        </li>
      </ul>
    </div>
  );
}
