import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "dark"
  | "secondary"
  | "outline"
  | "outline-light"
  | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#2f83e6] text-white font-semibold hover:bg-[#4695f2] active:translate-y-px shadow-lg shadow-blue-950/25 hover:shadow-xl hover:shadow-blue-950/30",
  dark:
    "bg-ink text-editorial font-semibold hover:bg-[#222622] active:translate-y-px",
  secondary:
    "border border-signal/50 bg-signal/10 text-signal font-semibold hover:bg-signal hover:text-ink",
  outline:
    "border border-white/35 bg-white/5 text-white hover:border-white/70 hover:bg-white/10",
  "outline-light":
    "border border-ink/20 bg-white text-ink hover:border-ink hover:bg-ink/5",
  ghost: "text-light-muted hover:bg-white/5 hover:text-light",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-10 px-3.5 py-2 text-xs",
  md: "min-h-11 px-5 py-2.5 text-xs sm:text-sm",
  lg: "min-h-12 px-6 py-3 text-sm",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300";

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
