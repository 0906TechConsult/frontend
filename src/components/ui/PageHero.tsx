import Link from "next/link";
import type { ReactNode } from "react";
import { HERO_PILLARS } from "@/data/company";
import { Container } from "./Container";
import { KineticPillarBand } from "./KineticPillarBand";
import { Parallax } from "./Parallax";

interface PageHeroProps {
  routeLabel: string;
  badgeText?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}

export function PageHero({
  routeLabel,
  badgeText,
  title,
  description,
  actions,
}: PageHeroProps) {
  return (
    <section className="relative flex min-h-svh flex-col justify-between overflow-hidden border-b border-line bg-canvas bg-crosshair-grid text-light">
      {/* Parallax Cobalt Ambient Glow (matches HeroSection) */}
      <Parallax
        speed={0.22}
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2"
      >
        <div className="h-120 w-200 rounded-full bg-signal/12 blur-[140px]" />
      </Parallax>

      <Container className="relative flex flex-1 flex-col justify-end pt-24 pb-8 sm:pt-28 sm:pb-10">
        {/* Top Breadcrumb & Status */}
        <div className="hero-stagger-1 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="font-mono text-xs text-light-muted"
          >
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="transition-colors hover:text-signal">
                  Overview
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-semibold text-signal" aria-current="page">
                {routeLabel}
              </li>
            </ol>
          </nav>

          {badgeText && (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald/25 bg-emerald/10 px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-emerald">
              <span
                aria-hidden="true"
                className="status-dot-pulse h-1.5 w-1.5 rounded-full bg-emerald"
              />
              {badgeText}
            </span>
          )}
        </div>

        {/* Vertically Centered 2-Column Hero Grid (matches HeroSection) */}
        <div className="my-auto py-6 sm:py-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <h1 className="text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.98] font-bold tracking-[-0.04em] text-light text-balance">
                <span className="block overflow-hidden pb-1">
                  <span className="text-mask-line-1 block">{title}</span>
                </span>
              </h1>
            </div>

            <div className="hero-stagger-3 min-w-0 lg:col-span-5 lg:pb-1">
              <p className="max-w-md text-base leading-relaxed font-medium text-light-muted sm:text-[17px]">
                {description}
              </p>

              {actions && (
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  {actions}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom 4-Column Hairline Spec Strip (matches HeroSection) */}
        <dl className="hero-stagger-4 grid grid-cols-1 gap-y-3 border-t border-line pt-5 sm:grid-cols-2 sm:gap-y-4 md:grid-cols-4">
          {HERO_PILLARS.map((item, idx) => (
            <div
              key={item.label}
              className={`min-w-0 py-1.5 sm:py-2 ${
                idx > 0
                  ? "border-t border-line pt-3 sm:border-t-0 sm:pt-2 md:border-l md:border-line md:pl-6"
                  : ""
              } ${idx % 2 === 1 ? "sm:border-l sm:border-line sm:pl-5 md:pl-6" : "sm:pr-3"}`}
            >
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-widest text-light-muted">
                {item.label}
              </dt>
              <dd className="mt-1 text-sm font-bold tracking-tight text-light sm:text-base">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* Signature Kinetic Ribbon Horizon (matches HeroSection) */}
      <KineticPillarBand />
    </section>
  );
}
