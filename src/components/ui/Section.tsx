import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./Container";

type SurfaceVariant = "dark" | "dark-elevated" | "light" | "light-subtle";
type SectionSpacing = "sm" | "md" | "lg";

const SURFACE_MAP: Record<SurfaceVariant, string> = {
  dark: "bg-canvas text-light border-line",
  "dark-elevated": "bg-surface text-light border-line",
  light: "bg-canvas text-light border-line",
  "light-subtle": "bg-surface text-light border-line",
};

const SPACING_MAP: Record<SectionSpacing, string> = {
  sm: "py-12 sm:py-16",
  md: "py-16 sm:py-20",
  lg: "py-20 sm:py-24",
};

interface SectionProps {
  id?: string;
  surface?: SurfaceVariant;
  spacing?: SectionSpacing;
  bordered?: boolean;
  containerSize?: "sm" | "md" | "lg" | "xl" | "full";
  className?: string;
  children: ReactNode;
}

export function Section({
  id,
  surface = "dark",
  spacing = "lg",
  bordered = true,
  containerSize = "xl",
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "transition-colors duration-300",
        SURFACE_MAP[surface],
        SPACING_MAP[spacing],
        bordered && "border-b",
        className
      )}
    >
      <Container size={containerSize}>{children}</Container>
    </section>
  );
}

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  theme?: "dark" | "light";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="font-mono text-xs uppercase tracking-widest text-light-muted">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-light sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-light-muted">
          {description}
        </p>
      )}
    </div>
  );
}
