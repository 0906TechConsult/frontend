import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardVariant = "default" | "light" | "terminal" | "verified";

const CARD_VARIANT_MAP: Record<CardVariant, string> = {
  default: "border-line bg-surface text-light",
  light: "border-line bg-surface text-light shadow-xs",
  terminal: "border-line bg-surface text-light shadow-2xl shadow-black/15",
  verified: "border-emerald/35 bg-emerald/10 text-light",
};

interface CardProps {
  variant?: CardVariant;
  className?: string;
  children: ReactNode;
}

export function Card({ variant = "default", className, children }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border transition-colors duration-300",
        CARD_VARIANT_MAP[variant],
        className
      )}
    >
      {children}
    </div>
  );
}

type BadgeVariant = "default" | "signal" | "emerald" | "dark";

const BADGE_VARIANT_MAP: Record<BadgeVariant, string> = {
  default: "border-line bg-surface-card text-light-muted",
  signal: "border-signal/40 bg-signal/15 text-ink",
  emerald: "border-emerald/35 bg-emerald/10 text-emerald",
  dark: "border-line bg-surface-card text-light",
};

interface BadgeProps {
  variant?: BadgeVariant;
  pulse?: boolean;
  className?: string;
  children: ReactNode;
}

export function Badge({
  variant = "default",
  pulse = false,
  className,
  children,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs",
        BADGE_VARIANT_MAP[variant],
        className
      )}
    >
      {pulse && (
        <span
          aria-hidden="true"
          className="status-dot-pulse h-2 w-2 rounded-full bg-current"
        />
      )}
      <span>{children}</span>
    </span>
  );
}
