"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export interface ChartPoint {
  label: string;
  paid: number;
  pending: number;
}

function formatCompactCurrency(val: number, currency: string): string {
  const code = (currency || "NGN").toUpperCase();
  const locale = code === "NGN" ? "en-NG" : "en-US";
  if (val >= 1_000_000) {
    return `${new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: 1,
    }).format(val / 1_000_000)}M`;
  }
  if (val >= 1_000) {
    return `${new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: 0,
    }).format(val / 1_000)}k`;
  }
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(val);
}

export function RevenueTrendChart({
  data,
  currency = "NGN",
}: {
  data: ChartPoint[];
  currency?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const fmt = (val: number) =>
    new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(val);

  const safeData = data.length > 0 ? data : [{ label: "Current", paid: 0, pending: 0 }];
  const totals = safeData.map((d) => d.paid + d.pending);
  const maxVal = Math.max(100, ...totals);

  const totalPaid = safeData.reduce((s, d) => s + d.paid, 0);
  const totalPending = safeData.reduce((s, d) => s + d.pending, 0);
  const totalAll = totalPaid + totalPending;
  const collectionPct = totalAll > 0 ? Math.round((totalPaid / totalAll) * 100) : 0;

  // SVG coordinate system
  const svgW = 640;
  const svgH = 220;
  const padL = 62;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const baseY = padT + plotH;

  const yTicks = [1, 0.66, 0.33, 0];
  const stepX = plotW / safeData.length;

  // Compute spline points for Total Volume trajectory
  const linePoints = safeData.map((d, idx) => {
    const x = padL + stepX * idx + stepX / 2;
    const y = baseY - ((d.paid + d.pending) / maxVal) * plotH;
    return { x, y };
  });

  const linePath = linePoints
    .map((pt, idx) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = linePoints[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(" ");

  const areaPath =
    linePoints.length > 0
      ? `${linePath} L ${linePoints[linePoints.length - 1].x} ${baseY} L ${linePoints[0].x} ${baseY} Z`
      : "";

  const activePoint = hoveredIdx !== null ? safeData[hoveredIdx] : null;

  return (
    <div className="space-y-4">
      {/* Top Legend & Live Inspection Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-light-muted">
            <span className="h-2.5 w-2.5 rounded-xs bg-signal" />
            Collected
          </span>
          <span className="inline-flex items-center gap-1.5 text-light-muted">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald" />
            Pending
          </span>
          <span className="inline-flex items-center gap-1.5 text-light-muted">
            <span className="h-0.5 w-3.5 rounded-full bg-signal" />
            Gross Volume
          </span>
        </div>

        <div className="rounded-lg border border-line bg-canvas px-3 py-1 font-mono text-[11px] text-light">
          {activePoint ? (
            <>
              <span className="text-light-muted">{activePoint.label}:</span>{" "}
              <span className="font-semibold text-signal">
                {fmt(activePoint.paid)}
              </span>{" "}
              <span className="text-light-muted">/</span>{" "}
              <span className="font-semibold text-emerald">
                {fmt(activePoint.pending)} pending
              </span>
            </>
          ) : (
            <span className="text-light-muted">
              Hover period for breakdown
            </span>
          )}
        </div>
      </div>

      {/* Precision SVG Chart */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="h-56 w-full select-none"
          role="img"
          aria-label="Revenue and cashflow trend chart"
        >
          <defs>
            <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--signal)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--signal)" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="paidBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--signal)" stopOpacity="1" />
              <stop offset="100%" stopColor="var(--signal)" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id="pendingBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--emerald)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="var(--emerald)" stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Ticks */}
          {yTicks.map((ratio) => {
            const y = baseY - ratio * plotH;
            const labelVal = Math.round(maxVal * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padL}
                  y1={y}
                  x2={svgW - padR}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity={ratio === 0 ? 0.25 : 0.1}
                  strokeDasharray={ratio === 0 ? undefined : "3 4"}
                  className="text-light-muted"
                />
                <text
                  x={padL - 10}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-light-muted font-mono text-[10px]"
                >
                  {formatCompactCurrency(labelVal, currency)}
                </text>
              </g>
            );
          })}

          {/* Total Volume Area + Spline */}
          {areaPath && <path d={areaPath} fill="url(#revAreaGrad)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="var(--signal)"
              strokeWidth="2"
              strokeOpacity="0.65"
            />
          )}

          {/* Columns, Hover Crosshairs & Interactive Nodes */}
          {safeData.map((d, idx) => {
            const centerX = padL + stepX * idx + stepX / 2;
            const barW = Math.min(22, Math.max(12, stepX * 0.18));
            const paidH = Math.max(d.paid > 0 ? 4 : 0, (d.paid / maxVal) * plotH);
            const pendH = Math.max(
              d.pending > 0 ? 4 : 0,
              (d.pending / maxVal) * plotH
            );
            const isHovered = hoveredIdx === idx;
            const pt = linePoints[idx];

            return (
              <g
                key={d.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {/* Invisible hit zone */}
                <rect
                  x={padL + stepX * idx}
                  y={padT}
                  width={stepX}
                  height={plotH + padB}
                  fill="transparent"
                />

                {isHovered && (
                  <line
                    x1={centerX}
                    y1={padT}
                    x2={centerX}
                    y2={baseY}
                    stroke="var(--signal)"
                    strokeOpacity="0.35"
                    strokeDasharray="3 3"
                  />
                )}

                <rect
                  x={centerX - barW - 2}
                  y={baseY - paidH}
                  width={barW}
                  height={paidH}
                  rx="4"
                  fill="url(#paidBarGrad)"
                  opacity={hoveredIdx !== null && !isHovered ? 0.45 : 1}
                />
                <rect
                  x={centerX + 2}
                  y={baseY - pendH}
                  width={barW}
                  height={pendH}
                  rx="4"
                  fill="url(#pendingBarGrad)"
                  opacity={hoveredIdx !== null && !isHovered ? 0.45 : 1}
                />

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5 : 3.5}
                  fill="var(--surface)"
                  stroke="var(--signal)"
                  strokeWidth="2"
                />

                <text
                  x={centerX}
                  y={svgH - 10}
                  textAnchor="middle"
                  className={cn(
                    "font-mono text-[10px]",
                    isHovered ? "fill-light font-semibold" : "fill-light-muted"
                  )}
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Executive Summary Strip */}
      <div className="grid grid-cols-3 gap-3 border-t border-line pt-3.5 text-xs">
        <div>
          <p className="font-mono text-[10px] text-light-muted uppercase">
            Collected
          </p>
          <p className="mt-0.5 font-semibold text-light">{fmt(totalPaid)}</p>
        </div>
        <div>
          <p className="font-mono text-[10px] text-light-muted uppercase">
            Outstanding
          </p>
          <p className="mt-0.5 font-semibold text-light">{fmt(totalPending)}</p>
        </div>
        <div>
          <p className="font-mono text-[10px] text-light-muted uppercase">
            Collection Rate
          </p>
          <p className="mt-0.5 font-semibold text-emerald">{collectionPct}%</p>
        </div>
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
  const radius = 40;
  const circumference = 2 * Math.PI * radius;

  const segments = items.slice(0, 5).reduce<
    {
      label: string;
      value: number;
      pct: number;
      displayValue: string;
      strokeLen: number;
      dashOffset: number;
      colorClass: string;
      dotClass: string;
    }[]
  >((acc, item, idx) => {
    const prevUsed = acc.reduce((s, x) => s + x.strokeLen, 0);
    const ratio = item.value / total;
    const strokeLen = ratio * circumference;
    acc.push({
      ...item,
      pct: Math.round(ratio * 100),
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
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
          <circle
            cx="55"
            cy="55"
            r={radius + 8}
            fill="none"
            strokeWidth="1"
            strokeDasharray="2 4"
            className="stroke-line-strong"
          />
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            strokeWidth="11"
            className="stroke-surface-card"
          />
          {segments.map((seg, idx) => (
            <circle
              key={seg.label}
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              strokeWidth={hoveredIdx === idx ? "13.5" : "11"}
              strokeDasharray={`${seg.strokeLen} ${circumference}`}
              strokeDashoffset={seg.dashOffset}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={cn(
                "cursor-pointer transition-all duration-200",
                seg.colorClass,
                hoveredIdx !== null && hoveredIdx !== idx
                  ? "opacity-35"
                  : "opacity-100"
              )}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className="max-w-full truncate font-mono text-[9px] tracking-widest text-light-muted uppercase">
            {active ? active.label : centerLabel}
          </span>
          <span className="mt-0.5 text-xl font-bold text-light">
            {active ? `${active.pct}%` : total}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-3">
        {segments.map((seg, idx) => (
          <div
            key={seg.label}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className="cursor-pointer space-y-1.5 rounded-lg px-2 py-1 transition-colors hover:bg-canvas"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 font-medium text-light">
                <span className={cn("h-2 w-2 rounded-full", seg.dotClass)} />
                {seg.label}
              </span>
              <span className="font-mono text-light-muted">
                {seg.displayValue} ({seg.pct}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-card">
              <div
                className={cn("h-full rounded-full", seg.dotClass)}
                style={{ width: `${Math.max(4, seg.pct)}%` }}
              />
            </div>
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
