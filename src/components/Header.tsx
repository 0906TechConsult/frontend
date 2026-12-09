"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_ROUTES } from "@/data/company";
import { cn } from "@/lib/cn";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 48);
      setHidden(y > 180 && y > lastY + 3 && !mobileMenuOpen);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileMenuOpen]);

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

  const isLightHeader = isHome && !scrolled && !mobileMenuOpen;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-500 ease-out",
        hidden && !mobileMenuOpen && "-translate-y-full",
        scrolled ? "px-3 pt-3 sm:px-6" : "px-0 pt-0",
        isLightHeader ? "bg-signal" : "bg-transparent"
      )}
    >
      {/* Top-level bar that morphs between full-bleed expanded and floating compact pill */}
      <div
        className={cn(
          "mx-auto transition-all duration-500 ease-out",
          scrolled
            ? "max-w-5xl rounded-full border border-white/15 bg-[#080a08]/88 px-4 py-2.5 text-light shadow-2xl shadow-black/50 backdrop-blur-xl sm:px-6"
            : isLightHeader
              ? "max-w-7xl px-4 py-5 text-ink sm:px-6 lg:px-8"
              : "max-w-full border-b border-white/10 bg-[#080a08]/95 px-4 py-4 text-light backdrop-blur-md sm:px-6 lg:px-8"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          {/* Left: Editorial Monogram */}
          <Link
            href="/"
            aria-label="0906 Technologies Home"
            className="group inline-flex items-center gap-3"
          >
            <span
              className={cn(
                "flex items-center justify-center rounded-full font-mono font-bold tracking-tighter transition-all duration-300 group-hover:scale-105",
                scrolled ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm",
                isLightHeader ? "bg-ink text-signal" : "bg-signal text-ink"
              )}
            >
              09.
            </span>
            <span
              className={cn(
                "hidden font-mono text-xs font-semibold tracking-widest transition-all duration-300 sm:inline-block",
                scrolled && "lg:inline-block sm:hidden",
                isLightHeader ? "text-ink" : "text-light"
              )}
            >
              0906 TECH
            </span>
          </Link>

          {/* Center: Clean Editorial Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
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
                    "rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200",
                    isLightHeader
                      ? isActive
                        ? "bg-ink/12 text-ink font-semibold"
                        : "text-ink/80 hover:bg-ink/6 hover:text-ink"
                      : isActive
                        ? "bg-white/12 text-light font-semibold"
                        : "text-light-muted hover:bg-white/6 hover:text-light"
                  )}
                >
                  {route.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Pill CTA + Mobile Trigger */}
          <div className="flex items-center gap-3">
            <Link
              href="/contact"
              className={cn(
                "btn-shine hidden items-center gap-2.5 rounded-full font-semibold transition-all duration-300 hover:-translate-y-0.5 sm:inline-flex",
                scrolled ? "min-h-9 pl-4 pr-2 py-1.5 text-xs" : "min-h-11 pl-5 pr-2.5 py-2 text-xs",
                isLightHeader
                  ? "bg-ink text-light hover:bg-ink/90"
                  : "bg-signal text-ink hover:bg-[#ffe047]"
              )}
            >
              <span>Start a project</span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex items-center justify-center rounded-full text-xs transition-transform duration-200 group-hover:rotate-90",
                  scrolled ? "h-5 w-5" : "h-6 w-6",
                  isLightHeader
                    ? "bg-white/15 text-light"
                    : "bg-ink/15 text-ink"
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
              className={cn(
                "inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border px-4 font-mono text-xs font-semibold md:hidden",
                isLightHeader
                  ? "border-ink/25 bg-ink/8 text-ink"
                  : "border-white/15 bg-surface-card text-light"
              )}
            >
              {mobileMenuOpen ? "ESC" : "MENU"}
            </button>
          </div>
        </div>

        {/* Scroll progress bar tucked cleanly at the bottom of the header */}
        {!scrolled && (
          <div
            aria-hidden="true"
            className={cn(
              "scroll-progress-bar mt-3 h-0.5 w-full rounded-full",
              isLightHeader
                ? "bg-ink/20"
                : "bg-linear-to-r from-signal via-lime to-emerald"
            )}
          />
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="mt-2 rounded-2xl border border-white/10 bg-[#080a08] px-4 py-5 text-light shadow-2xl md:hidden"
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
                      "flex min-h-11 items-center rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-white/10 text-light"
                        : "text-light-muted hover:bg-white/5 hover:text-light"
                    )}
                  >
                    {route.label}
                  </Link>
                </li>
              );
            })}
            <li className="mt-3 border-t border-white/10 pt-3">
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-signal px-5 py-3 text-sm font-semibold text-ink"
              >
                <span>Start a project</span>
                <span aria-hidden="true">+</span>
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
