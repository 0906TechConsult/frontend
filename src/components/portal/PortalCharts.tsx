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
  currency = "NGN",
}: {
  data: ChartPoint[];
  currency?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(1, ...data.map((d) => d.paid + d.pending));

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
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald/75" />
            Pending / Invoiced
          </span>
        </div>

        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="rounded-lg border border-line bg-canvas px-3 py-1 font-mono text-[11px] text-light">
            {data[hoveredIdx].label}:{" "}
            <span className="text-signal">{fmt(data[hoveredIdx].paid)}</span>{" "}
            paid •{" "}
            <span className="text-emerald">
              {fmt(data[hoveredIdx].pending)}
            </span>{" "}
            pending
          </div>
        )}
      </div>

      {/* Interactive Layered Bar Chart with Horizontal Reference Grid */}
      <div className="relative h-48 border-b border-line pt-4 pb-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-4 bottom-2 flex flex-col justify-between"
        >
          <div className="border-t border-dashed border-line/70" />
          <div className="border-t border-dashed border-line/70" />
          <div className="border-t border-dashed border-line/70" />
        </div>

        <div className="relative z-10 grid h-full grid-cols-4 items-end gap-3 sm:gap-5">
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
                      "w-1/2 rounded-t-md bg-linear-to-t from-signal/80 to-signal transition-all duration-300",
                      isHovered ? "opacity-100" : "opacity-85"
                    )}
                    style={{ height: `${Math.max(6, paidPct)}%` }}
                    title={`Collected: ${fmt(point.paid)}`}
                  />
                  <div
                    className={cn(
                      "w-1/2 rounded-t-md bg-linear-to-t from-emerald/60 to-emerald transition-all duration-300",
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

const DONUT_COLORS = [
  "stroke-signal",
  "stroke-emerald",
  "stroke-amber-400",
  "stroke-cyan-400",
  "stroke-indigo-400",
] as const;

const DOT_COLORS = [
  "bg-signal",
  "bg-emerald",
  "bg-amber-400",
  "bg-cyan-400",
  "bg-indigo-400",
] as const;

export function SectorDonutChart({
  items,
  centerLabel = "Total",
}: {
  items: { label: string; value: number; displayValue: string }[];
  centerLabel?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const total = Math.max(
    1,
    items.reduce((sum, item) => sum + item.value, 0)
  );
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  const segments = items.slice(0, 5).reduce<
    {
      label: string;
      value: number;
      displayValue: string;
      strokeLen: number;
      dashOffset: number;
      colorClass: string;
      dotClass: string;
    }[]
  >((acc, item, idx) => {
    const prevUsed = acc.reduce((s, x) => s + x.strokeLen, 0);
    const pct = item.value / total;
    const strokeLen = pct * circumference;
    acc.push({
      ...item,
      strokeLen,
      dashOffset: -prevUsed,
      colorClass: DONUT_COLORS[idx % DONUT_COLORS.length],
      dotClass: DOT_COLORS[idx % DOT_COLORS.length],
    });
    return acc;
  }, []);

  const active = hoveredIdx !== null ? segments[hoveredIdx] : null;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            strokeWidth="10"
            className="stroke-surface-card"
          />
          {segments.map((seg, idx) => (
            <circle
              key={seg.label}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              strokeWidth={hoveredIdx === idx ? "12.5" : "10"}
              strokeDasharray={`${seg.strokeLen} ${circumference}`}
              strokeDashoffset={seg.dashOffset}
              strokeLinecap="butt"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={cn(
                "cursor-pointer transition-all duration-200",
                seg.colorClass,
                hoveredIdx !== null && hoveredIdx !== idx ? "opacity-40" : "opacity-100"
              )}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-[9px] tracking-widest text-light-muted uppercase">
            {active ? active.label : centerLabel}
          </span>
          <span className="mt-0.5 text-lg font-bold text-light">
            {active ? active.value : total}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2.5">
        {segments.map((seg, idx) => (
          <div
            key={seg.label}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs transition-colors hover:bg-canvas"
          >
            <span className="flex items-center gap-2 font-medium text-light">
              <span className={cn("h-2 w-2 rounded-full", seg.dotClass)} />
              {seg.label}
            </span>
            <span className="font-mono text-light-muted">
              {seg.displayValue}
            </span>
          </div>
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
        const widthPct = Math.max(6, Math.round((item.value / max) * 100));
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-light">{item.label}</span>
              <span className="font-mono text-light-muted">
                {item.displayValue}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-card">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  item.accent ?? "bg-signal"
                )}
                style={{ width: `${widthPct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function EmptyStateIllustration({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 120 72"
        fill="none"
        className="h-16 w-28 text-light-muted/40"
      >
        <rect
          x="10"
          y="10"
          width="100"
          height="52"
          rx="10"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <path
          d="M24 46 L44 32 L62 40 L84 22 L96 28"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="32" r="2.5" className="fill-signal" />
        <circle cx="84" cy="22" r="2.5" className="fill-emerald" />
      </svg>
      <p className="mt-3 text-xs font-semibold text-light">{title}</p>
      <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-light-muted">
        {description}
      </p>
    </div>
  );
}
