import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "./Card";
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
    <section className="relative overflow-hidden border-b border-line bg-canvas bg-crosshair-grid pt-28 text-light sm:pt-32">
      {/* Parallax Cobalt Ambient Glow (matches HeroSection) */}
      <Parallax
        speed={0.2}
        className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2"
      >
        <div className="h-96 w-180 rounded-full bg-signal/12 blur-[130px]" />
      </Parallax>

      <Container className="relative pb-12 sm:pb-16">
        <nav
          aria-label="Breadcrumb"
          className="hero-stagger-1 mb-6 font-mono text-xs text-light-muted"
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
          <div className="hero-stagger-1 mb-5">
            <Badge variant="emerald" pulse>
              {badgeText}
            </Badge>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <h1 className="text-[clamp(2.15rem,5.2vw,4rem)] leading-[1.02] font-bold tracking-[-0.035em] text-light text-balance">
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
              <div className="mt-6 flex flex-wrap gap-3">{actions}</div>
            )}
          </div>
        </div>
      </Container>

      {/* Signature Kinetic Ribbon Horizon (matches HeroSection) */}
      <KineticPillarBand />
    </section>
  );
}
