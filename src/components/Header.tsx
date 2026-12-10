"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { NAV_ROUTES } from "@/data/company";
import { cn } from "@/lib/cn";

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-50 transition-all duration-300 ease-out",
        scrolled ? "px-3 pt-3 sm:px-6" : "px-0 pt-0"
      )}
    >
      <div
        className={cn(
          "mx-auto transition-all duration-300 ease-out",
          scrolled
            ? "max-w-5xl rounded-full border border-line bg-surface/90 px-4 py-2 text-light shadow-xl shadow-black/15 backdrop-blur-xl sm:px-5"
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
              setMobileMenuOpen(false);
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

          {/* Desktop Navigation (lg+ to prevent tablet crowding) */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_ROUTES.map((route) => {
              const isActive =
                route.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(route.href);

              return (
                <Link
                  key={route.href}
                  href={route.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-contrast-bg font-semibold text-contrast-text"
                      : "text-light-muted hover:bg-hover-surface hover:text-light"
                  )}
                >
                  {route.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions: Theme Toggle + CTA + Mobile/Tablet Menu */}
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />

            <Link
              href="/contact"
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
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={
                mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 items-center justify-center rounded-full border border-line bg-surface/85 px-3.5 font-mono text-xs font-semibold text-light backdrop-blur-md transition-colors hover:border-signal lg:hidden"
            >
              {mobileMenuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </div>

      {/* Scroll Progress Indicator — appears only on scroll */}
      {scrolled && (
        <div
          aria-hidden="true"
          className="mx-auto mt-1 max-w-4xl overflow-hidden rounded-full px-4"
        >
          <div className="scroll-progress-bar h-0.5 w-full rounded-full bg-linear-to-r from-signal via-sky-400 to-emerald opacity-75" />
        </div>
      )}

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      <div
        className={cn(
          "mx-auto max-w-5xl px-3 transition-all duration-300 ease-out sm:px-6 lg:hidden",
          mobileMenuOpen
            ? "pointer-events-auto mt-2 translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        )}
      >
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile"
            className="rounded-2xl border border-line bg-surface/95 p-4 text-light shadow-2xl backdrop-blur-xl"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ROUTES.map((route) => {
                const isActive =
                  route.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(route.href);

                return (
                  <li key={route.href}>
                    <Link
                      href={route.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex min-h-12 items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-contrast-bg font-semibold text-contrast-text"
                          : "text-light-muted hover:bg-hover-surface hover:text-light"
                      )}
                    >
                      <span>{route.label}</span>
                      <span aria-hidden="true" className="text-xs opacity-60">
                        &rarr;
                      </span>
                    </Link>
                  </li>
                );
              })}
              <li className="mt-2 border-t border-line pt-3 sm:hidden">
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-signal px-5 py-3 text-sm font-semibold text-white"
                >
                  <span>Start a project</span>
                  <span aria-hidden="true">+</span>
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
