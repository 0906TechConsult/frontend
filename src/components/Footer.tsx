"use client";

import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";
import { Container } from "@/components/ui/Container";
import { COMPANY_PROFILE, NAV_ROUTES, SOCIAL_LINKS } from "@/data/company";

const SERVICE_LINKS = [
  { label: "Websites & Portals", href: "/capabilities" },
  { label: "IT & Digital Strategy", href: "/capabilities" },
  { label: "Cloud & System Care", href: "/capabilities" },
  { label: "Workflow Automation", href: "/capabilities" },
] as const;

function SocialIcon({ id }: { id: (typeof SOCIAL_LINKS)[number]["id"] }) {
  if (id === "linkedin") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-4 w-4"
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  }
  if (id === "x") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-4 w-4"
      >
        <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
        <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
      </svg>
    );
  }
  if (id === "github") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-4 w-4"
      >
        <path d="M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="h-4 w-4"
    >
      <path d="M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9" />
      <path d="M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1" />
    </svg>
  );
}

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-line bg-surface text-light transition-colors duration-300">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 border-b border-line pb-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Socials */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
              aria-label="0906 Technologies Home"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-contrast-bg font-mono text-xs font-bold tracking-tighter text-contrast-text">
                0906
              </span>
              <span className="font-mono text-xs font-semibold tracking-widest text-light">
                TECHNOLOGIES
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-light-muted">
              Helping growing organizations and enterprises build dependable
              digital platforms, streamline operations, and scale their IT
              experience.
            </p>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  title={social.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-canvas text-light-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-signal hover:text-signal"
                >
                  <SocialIcon id={social.id} />
                </a>
              ))}
            </div>
          </div>

          {/* Company Links */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-light">
              Company
            </h2>
            <ul className="mt-4 space-y-3">
              {NAV_ROUTES.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="text-sm text-light-muted transition-colors hover:text-signal"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Links */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-light">
              Services
            </h2>
            <ul className="mt-4 space-y-3">
              {SERVICE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-light-muted transition-colors hover:text-signal"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact & Investor/Company Updates */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-light">
              Connect &amp; Updates
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${COMPANY_PROFILE.email}`}
                  className="font-mono text-xs font-medium text-light underline-offset-4 hover:text-signal hover:underline"
                >
                  {COMPANY_PROFILE.email}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY_PROFILE.phoneHref}
                  className="font-mono text-xs text-light-muted transition-colors hover:text-signal"
                >
                  {COMPANY_PROFILE.phone}
                </a>
              </li>
              <li className="text-xs text-light-muted">
                {COMPANY_PROFILE.cityRegion} • Remote Worldwide
              </li>
            </ul>

            <div className="mt-5 border-t border-line pt-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                Quarterly &amp; Investor Briefs
              </p>
              <NewsletterForm />
            </div>
          </div>
        </div>

        {/* Bottom Legal, Status & Back to Top */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-light-muted">
            <span className="inline-flex items-center gap-2 font-mono">
              <span
                aria-hidden="true"
                className="status-dot-pulse h-2 w-2 rounded-full bg-emerald"
              />
              <span>Available for new partnerships</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              •
            </span>
            <span className="font-mono">
              CAC Registered (BN {COMPANY_PROFILE.bnNumber})
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              •
            </span>
            <Link
              href="/privacy"
              className="font-mono text-xs text-light-muted transition-colors hover:text-signal"
            >
              Privacy
            </Link>
            <span aria-hidden="true" className="hidden sm:inline">
              •
            </span>
            <Link
              href="/terms"
              className="font-mono text-xs text-light-muted transition-colors hover:text-signal"
            >
              Terms
            </Link>
            <span aria-hidden="true" className="hidden sm:inline">
              •
            </span>
            <Link
              href="/portal"
              className="font-mono text-xs text-light-muted transition-colors hover:text-signal"
            >
              Partner &amp; Staff Portal
            </Link>
          </div>

          <div className="flex w-full items-center justify-between gap-6 sm:w-auto sm:justify-end">
            <p className="text-xs text-light-muted">
              © 2026 {COMPANY_PROFILE.name}.
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 py-1.5 font-mono text-xs text-light-muted transition-colors hover:border-signal hover:text-light"
            >
              <span>Top</span>
              <span aria-hidden="true">&uarr;</span>
            </button>
          </div>
        </div>
      </Container>
    </footer>
  );
}
