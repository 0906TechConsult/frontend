import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "contrast"
  | "secondary"
  | "outline"
  | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-signal text-white font-semibold hover:bg-signal-hover active:translate-y-px shadow-sm shadow-signal/20",
  contrast:
    "bg-contrast-bg text-contrast-text font-semibold hover:bg-contrast-hover active:translate-y-px",
  secondary:
    "border border-signal/40 bg-signal-soft text-signal font-semibold hover:bg-signal hover:text-white",
  outline:
    "border border-line-strong bg-surface text-light font-medium hover:border-signal hover:bg-hover-surface",
  ghost:
    "text-light-muted hover:bg-hover-surface hover:text-light",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 py-2 text-xs",
  md: "min-h-11 px-5 py-2.5 text-xs sm:text-sm",
  lg: "min-h-12 px-6 py-3 text-sm",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 rounded-full font-sans transition-colors transition-transform duration-150 disabled:cursor-not-allowed disabled:opacity-60";

interface SharedButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  children: ReactNode;
}

export interface ButtonProps
  extends SharedButtonProps,
    Omit<ComponentPropsWithoutRef<"button">, "children" | "className"> {}

export function Button({
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        BASE_CLASSES,
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </button>
  );
}

export interface ButtonLinkProps extends SharedButtonProps {
  href: string;
  external?: boolean;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  external,
  className,
  children,
}: ButtonLinkProps) {
  const classes = cn(
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );

  if (external) {
    return (
      <a href={href} className={classes}>
        {leftIcon}
        <span>{children}</span>
        {rightIcon}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </Link>
  );
}
