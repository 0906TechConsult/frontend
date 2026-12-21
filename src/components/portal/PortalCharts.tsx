"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export interface ChartPoint {
  label: string;
  paid: number;
  pending: number;
}

export function RevenueTrendChart({
  data,
  currency = "USD",
}: {
  data: ChartPoint[];
  currency?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(
    1,
    ...data.map((d) => d.paid + d.pending)
  );

  const fmt = (val: number) =>
    new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-light-muted">
            <span className="h-2.5 w-2.5 rounded-xs bg-signal" />
            Collected
          </span>
          <span className="inline-flex items-center gap-1.5 text-light-muted">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald/70" />
            Pending / Invoiced
          </span>
        </div>

        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="rounded-lg border border-line bg-canvas px-3 py-1 font-mono text-[11px] text-light">
            {data[hoveredIdx].label}:{" "}
            <span className="text-signal">
              {fmt(data[hoveredIdx].paid)}
            </span>{" "}
            paid •{" "}
            <span className="text-emerald">
              {fmt(data[hoveredIdx].pending)}
            </span>{" "}
            pending
          </div>
        )}
      </div>

      {/* Crisp Interactive Bar Chart */}
      <div className="grid h-48 grid-cols-4 items-end gap-3 border-b border-line pt-4 pb-2 sm:gap-5">
        {data.map((point, idx) => {
          const paidPct = Math.round((point.paid / maxVal) * 100);
          const pendingPct = Math.round((point.pending / maxVal) * 100);
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={point.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="group flex h-full cursor-pointer flex-col items-center justify-end gap-2"
            >
              <div className="flex h-full w-full max-w-14 items-end justify-center gap-1.5">
                <div
                  className={cn(
                    "w-1/2 rounded-t-md bg-signal transition-all duration-300",
                    isHovered ? "opacity-100" : "opacity-85"
                  )}
                  style={{ height: `${Math.max(6, paidPct)}%` }}
                  title={`Collected: ${fmt(point.paid)}`}
                />
                <div
                  className={cn(
                    "w-1/2 rounded-t-md bg-emerald/75 transition-all duration-300",
                    isHovered ? "opacity-100" : "opacity-80"
                  )}
                  style={{ height: `${Math.max(4, pendingPct)}%` }}
                  title={`Pending: ${fmt(point.pending)}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-4 gap-3 text-center sm:gap-5">
        {data.map((point) => (
          <span
            key={point.label}
            className="truncate font-mono text-[11px] text-light-muted"
          >
            {point.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function HorizontalBarBreakdown({
  items,
}: {
  items: { label: string; value: number; displayValue: string; accent?: string }[];
}) {
  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = Math.round((item.value / max) * 100);
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-medium text-light">
                {item.label}
              </span>
              <span className="shrink-0 font-mono text-[11px] text-light-muted">
                {item.displayValue}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  item.accent ?? "bg-signal"
                )}
                style={{ width: `${Math.max(4, pct)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
