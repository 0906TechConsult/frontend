"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Flex } from "@/components/ui/Flex";
import { NAV_ROUTES } from "@/data/company";
import { cn } from "@/lib/cn";

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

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

  useEffect(() => {
    let previousY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      setHidden(currentY > 180 && currentY > previousY && !mobileMenuOpen);
      previousY = currentY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileMenuOpen]);

  const navLabels: Record<string, string> = { "/": "Home", "/capabilities": "What we do", "/architecture": "Our approach", "/company": "About", "/contact": "Contact" };
  return (
    <header className={cn("site-header sticky top-0 z-40 w-full border-b border-white/10 backdrop-blur-md", hidden && "site-header--hidden")}>
      {/* Scroll progress indicator */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar h-0.5 w-full bg-linear-to-r from-blue-300 via-blue-500 to-sky-300"
      />

      <Container className="site-header-inner py-4">
        <Flex align="center" justify="between" gap="md">
          <Link
            href="/"
            className="group inline-flex items-center gap-3 text-sm font-semibold tracking-tight text-light"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-signal/50 bg-signal/15 font-mono text-xs font-bold text-signal transition-colors group-hover:bg-signal group-hover:text-ink">
              09
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-xs font-semibold tracking-[.12em] text-light sm:text-sm">
                0906 TECHNOLOGIES
              </span>
              <span className="mt-1 text-[9px] font-medium tracking-[.12em] text-light-muted sm:text-[10px]">
                BUSINESS &amp; TECHNOLOGY, CONNECTED
              </span>
            </span>
          </Link>

          {/* Primary Desktop Navigation */}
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
                    "group rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-white/10 text-light"
                      : "text-light-muted hover:bg-white/5 hover:text-light"
                  )}
                >
                  {navLabels[route.href] ?? route.label}
                </Link>
              );
            })}
          </nav>

          <Flex align="center" gap="sm">
            <ButtonLink
              href="/contact"
              variant="primary"
              size="sm"
              className="hidden sm:inline-flex"
              rightIcon={<span aria-hidden="true">↗</span>}
            >
              Talk to us
            </ButtonLink>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={
                mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-white/15 bg-surface-card px-3 font-mono text-xs text-light md:hidden"
            >
              {mobileMenuOpen ? "ESC" : "MENU"}
            </button>
          </Flex>
        </Flex>
      </Container>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-white/10 bg-surface px-4 py-4 md:hidden"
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
                      "flex min-h-12 items-center rounded-xl px-4 py-3 text-base font-medium transition-colors",
                      isActive
                        ? "bg-white/10 text-light"
                        : "text-light-muted hover:bg-white/5 hover:text-light"
                    )}
                  >
                    {navLabels[route.href] ?? route.label}
                  </Link>
                </li>
              );
            })}
            <li className="mt-2 border-t border-white/10 pt-2">
              <ButtonLink
                href="/contact"
                variant="primary"
                size="md"
                className="w-full"
                rightIcon={<span aria-hidden="true">↗</span>}
              >
                Talk to us
              </ButtonLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
