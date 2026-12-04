import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "./Card";
import { Container } from "./Container";

interface PageHeroProps {
  index: string;
  routeLabel: string;
  badgeText?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}

export function PageHero({
  index,
  routeLabel,
  badgeText,
  title,
  description,
  actions,
}: PageHeroProps) {
  return (
    <section className="page-hero relative overflow-hidden border-b border-white/10 py-16 sm:py-20 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-95 w-180 -translate-x-1/2 rounded-full bg-signal/8 blur-[130px]"
      />
      <Container className="relative">
        <nav aria-label="Breadcrumb" className="mb-6 font-mono text-xs text-light-muted">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="transition-colors hover:text-blue-300">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-blue-300" aria-current="page">
              <span className="mr-2 font-mono text-xs text-blue-200/60" aria-hidden="true">{index}</span>
              {routeLabel}
            </li>
          </ol>
        </nav>

        {badgeText && (
          <Badge variant="signal" className="page-hero__badge mb-5">
            {badgeText}
          </Badge>
        )}

        <h1 className="max-w-3xl text-3xl font-semibold tracking-[-0.03em] text-light sm:text-5xl sm:leading-[1.08]">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-light-muted sm:text-lg">
          {description}
        </p>

        {actions && <div className="mt-8 flex flex-wrap gap-4">{actions}</div>}
      </Container>
    </section>
  );
}
