"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SpotlightCardProps {
  theme?: "dark" | "light";
  className?: string;
  children: ReactNode;
}

export function SpotlightCard({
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
        "spotlight-card rounded-xl border border-line bg-surface text-light shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md",
        className
      )}
    >
      {children}
    </div>
  );
}
