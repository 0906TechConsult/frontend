import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Direction = "row" | "col" | "row-responsive";
type Align = "start" | "center" | "end" | "stretch" | "baseline";
type Justify = "start" | "center" | "end" | "between" | "around";
type Gap = "none" | "xs" | "sm" | "md" | "lg" | "xl";

const DIRECTION_MAP: Record<Direction, string> = {
  row: "flex-row",
  col: "flex-col",
  "row-responsive": "flex-col md:flex-row",
};

const ALIGN_MAP: Record<Align, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

const JUSTIFY_MAP: Record<Justify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
};

const GAP_MAP: Record<Gap, string> = {
  none: "gap-0",
  xs: "gap-1.5",
  sm: "gap-3",
  md: "gap-4",
  lg: "gap-6",
  xl: "gap-8",
};

interface FlexProps {
  direction?: Direction;
  align?: Align;
  justify?: Justify;
  gap?: Gap;
  wrap?: boolean;
  className?: string;
  children: ReactNode;
}

export function Flex({
  direction = "row",
  align = "stretch",
  justify = "start",
  gap = "md",
  wrap = false,
  className,
  children,
}: FlexProps) {
  return (
    <div
      className={cn(
        "flex",
        DIRECTION_MAP[direction],
        ALIGN_MAP[align],
        JUSTIFY_MAP[justify],
        GAP_MAP[gap],
        wrap && "flex-wrap",
        className
      )}
    >
      {children}
    </div>
  );
}
