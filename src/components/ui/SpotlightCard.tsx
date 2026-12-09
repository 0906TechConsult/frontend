"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SpotlightCardProps {
  theme?: "dark" | "light";
  className?: string;
  children: ReactNode;
}

export function SpotlightCard({
  theme = "dark",
  className,
  children,
}: SpotlightCardProps) {
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--spot-x", `${x}px`);
    e.currentTarget.style.setProperty("--spot-y", `${y}px`);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className={cn(
        "spotlight-card rounded-xl border transition-all duration-200",
        theme === "light"
          ? "border-ink/12 bg-white text-ink shadow-xs hover:-translate-y-0.5 hover:border-ink/35 hover:shadow-md"
          : "border-white/10 bg-surface text-foreground hover:border-signal/40 hover:bg-surface-elevated",
        className
      )}
    >
      {children}
    </div>
  );
}
