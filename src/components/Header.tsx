"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { COMPANY_PROFILE, NAV_ROUTES } from "@/data/company";
import { cn } from "@/lib/cn";

const ROUTE_DESCRIPTIONS: Record<string, string> = {
  "/": "Practice overview & client focus",
  "/capabilities": "Websites, IT advisory & workflow systems",
  "/projects": "Real client partnerships & outcomes",
  "/architecture": "Our 4-stage delivery approach",
  "/careers": "Corporate team training & future roles",
  "/company": "Our story, standards & registration",
  "/contact": "Start a conversation with our team",
};

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed top-0 right-0 left-0 z-50 transition-all duration-300 ease-out",
        scrolled ? "px-3 pt-3 sm:px-6" : "px-0 pt-0"
      )}
    >
      <div
        className={cn(
          "mx-auto transition-all duration-300 ease-out",
          scrolled
            ? "max-w-4xl rounded-full border border-line bg-surface/90 px-4 py-2 text-light shadow-xl shadow-black/15 backdrop-blur-xl sm:px-5"
            : "max-w-7xl border-b border-transparent bg-transparent px-4 py-5 text-light sm:px-6 lg:px-8"
        )}
      >
        <div className="flex items-center justify-between gap-3">
          {/* Brand Monogram */}
          <Link
            href="/"
            scroll
            aria-label="0906 Technologies Home"
            onClick={(e) => {
              setMenuOpen(false);
              if (pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="group inline-flex shrink-0 items-center gap-2.5"
          >
            <span
              className={cn(
                "flex items-center justify-center rounded-full bg-contrast-bg font-mono font-bold tracking-tighter text-contrast-text transition-all duration-300 group-hover:scale-105",
                scrolled ? "h-8 w-8 text-[11px]" : "h-9 w-9 text-xs"
              )}
            >
              0906
            </span>
            <span className="hidden font-mono text-xs font-semibold tracking-widest text-light min-[380px]:inline-block">
              TECHNOLOGIES
            </span>
          </Link>

          {/* Clean Action Cluster: Theme + Primary CTA + Menu Button */}
          <div className="flex shrink-0 items-center gap-2.5">
            <ThemeToggle />

            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className={cn(
                "btn-shine hidden items-center gap-2 rounded-full bg-signal font-semibold whitespace-nowrap text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-signal-hover sm:inline-flex",
                scrolled
                  ? "min-h-9 py-1.5 pr-2 pl-4 text-xs"
                  : "min-h-10 py-2 pr-2.5 pl-4 text-xs"
              )}
            >
              <span>Start a project</span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex items-center justify-center rounded-full bg-white/20 text-xs text-white",
                  scrolled ? "h-5 w-5" : "h-6 w-6"
                )}
              >
                +
              </span>
            </Link>

            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="site-navigation-menu"
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              onClick={() => setMenuOpen((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border font-mono text-xs font-semibold transition-all duration-200",
                scrolled ? "h-9 px-3.5" : "h-10 px-4",
                menuOpen
                  ? "border-signal bg-signal text-white shadow-sm"
                  : "border-line bg-surface/85 text-light backdrop-blur-md hover:border-signal"
              )}
            >
              <span
                aria-hidden="true"
                className="relative flex h-3 w-3.5 flex-col justify-between"
              >
                <span
                  className={cn(
                    "h-0.5 w-full rounded-full bg-current transition-transform duration-200",
                    menuOpen && "translate-y-1.25 rotate-45"
                  )}
                />
                <span
                  className={cn(
                    "h-0.5 w-full rounded-full bg-current transition-opacity duration-200",
                    menuOpen && "opacity-0"
                  )}
                />
                <span
                  className={cn(
                    "h-0.5 w-full rounded-full bg-current transition-transform duration-200",
                    menuOpen && "-translate-y-1.25 -rotate-45"
                  )}
                />
              </span>
              <span>{menuOpen ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scroll Progress Indicator — appears only on scroll */}
      {scrolled && !menuOpen && (
        <div
          aria-hidden="true"
          className="mx-auto mt-1 max-w-3xl overflow-hidden rounded-full px-4"
        >
          <div className="scroll-progress-bar h-0.5 w-full rounded-full bg-linear-to-r from-signal via-sky-400 to-emerald opacity-75" />
        </div>
      )}

      {/* User-Centric Navigation Panel */}
      <div
        className={cn(
          "mx-auto max-w-4xl px-3 transition-all duration-250 ease-out sm:px-6",
          menuOpen
            ? "pointer-events-auto mt-2.5 translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        )}
      >
        {menuOpen && (
          <nav
            id="site-navigation-menu"
            aria-label="Primary Navigation"
            className="rounded-3xl border border-line bg-surface/95 p-4 text-light shadow-2xl shadow-black/25 backdrop-blur-xl sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between border-b border-line pb-3">
              <span className="font-mono text-[11px] font-semibold tracking-widest text-light-muted uppercase">
                Explore {COMPANY_PROFILE.shortName}
              </span>
              <span className="hidden font-mono text-[11px] text-light-muted sm:inline">
                Press Esc to close
              </span>
            </div>

            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2">
              {NAV_ROUTES.map((route) => {
                const isActive =
                  route.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(route.href);
                const description = ROUTE_DESCRIPTIONS[route.href];

                return (
                  <li key={route.href}>
                    <Link
                      href={route.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-all duration-200",
                        isActive
                          ? "border-contrast-bg bg-contrast-bg text-contrast-text shadow-sm"
                          : "border-transparent bg-transparent text-light hover:border-line hover:bg-hover-surface"
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">
                            {route.label}
                          </span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-signal"
                            />
                          )}
                        </div>
                        {description && (
                          <p
                            className={cn(
                              "mt-0.5 truncate text-xs",
                              isActive
                                ? "text-contrast-text/75"
                                : "text-light-muted"
                            )}
                          >
                            {description}
                          </p>
                        )}
                      </div>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "shrink-0 text-sm transition-transform duration-200 group-hover:translate-x-0.5",
                          isActive
                            ? "text-contrast-text"
                            : "text-light-muted group-hover:text-light"
                        )}
                      >
                        &rarr;
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-light-muted">
                <a
                  href={`mailto:${COMPANY_PROFILE.email}`}
                  className="transition-colors hover:text-light"
                >
                  {COMPANY_PROFILE.email}
                </a>
                <a
                  href={COMPANY_PROFILE.phoneHref}
                  className="transition-colors hover:text-light"
                >
                  {COMPANY_PROFILE.phone}
                </a>
              </div>

              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-signal px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-signal-hover sm:hidden"
              >
                <span>Start a project</span>
                <span aria-hidden="true">+</span>
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
