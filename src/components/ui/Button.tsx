import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "contrast"
  | "secondary"
  | "outline"
  | "ghost";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-signal text-white font-semibold shadow-sm shadow-signal/20 hover:bg-signal-hover hover:-translate-y-0.5 active:translate-y-0",
  contrast:
    "bg-contrast-bg text-contrast-text font-semibold hover:bg-contrast-hover hover:-translate-y-0.5 active:translate-y-0",
  secondary:
    "border border-signal/40 bg-signal-soft text-signal font-semibold hover:bg-signal hover:text-white",
  outline:
    "border border-line-strong bg-surface text-light font-medium hover:border-signal hover:bg-hover-surface",
  ghost:
    "text-light-muted hover:bg-hover-surface hover:text-light",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-4 py-2 text-xs",
  md: "min-h-11 px-5 py-2.5 text-xs sm:text-sm",
  lg: "min-h-12 px-6 py-3 text-sm",
  icon: "h-10 w-10 p-0",
};

const BASE_CLASSES =
  "group relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full font-sans whitespace-nowrap select-none transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-55";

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
      {leftIcon && (
        <span className="inline-flex shrink-0 items-center">{leftIcon}</span>
      )}
      {children}
      {rightIcon && (
        <span className="inline-flex shrink-0 items-center transition-transform duration-200 group-hover:translate-x-0.5">
          {rightIcon}
        </span>
      )}
    </button>
  );
}

export interface ButtonLinkProps extends SharedButtonProps {
  href: string;
  external?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  external,
  onClick,
  ariaLabel,
  className,
  children,
}: ButtonLinkProps) {
  const classes = cn(
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );

  const content = (
    <>
      {leftIcon && (
        <span className="inline-flex shrink-0 items-center">{leftIcon}</span>
      )}
      {children}
      {rightIcon && (
        <span className="inline-flex shrink-0 items-center transition-transform duration-200 group-hover:translate-x-0.5">
          {rightIcon}
        </span>
      )}
    </>
  );

  if (external) {
    return (
      <a href={href} onClick={onClick} aria-label={ariaLabel} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} onClick={onClick} aria-label={ariaLabel} className={classes}>
      {content}
    </Link>
  );
}
