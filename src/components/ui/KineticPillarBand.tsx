"use client";

import { useEffect, useRef } from "react";

const RIBBON_OFFSETS = [2, 16, 30, 44, 58, 72, 86, 100, 114, 128];

export function KineticPillarBand() {
  const scrollShiftRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollShiftRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let rafId = 0;

    const updateOnScroll = () => {
      const shift = Math.min(80, window.scrollY * 0.12);
      el.style.transform = `translate3d(-${shift.toFixed(1)}px, 0, 0)`;
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateOnScroll);
      }
    };

    updateOnScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="relative h-24 w-full shrink-0 overflow-hidden border-t border-line bg-surface/60 text-light/12 sm:h-32 lg:h-36"
    >
      <div
        ref={scrollShiftRef}
        className="h-full w-[calc(100%+280px)] will-change-transform"
      >
        <svg
          viewBox="0 0 1960 180"
          preserveAspectRatio="none"
          className="kinetic-ribbon-wave h-full w-full"
        >
          <defs>
            <pattern
              id="kinetic-ribbon-stripes"
              width="140"
              height="180"
              patternUnits="userSpaceOnUse"
            >
              {RIBBON_OFFSETS.map((x) => (
                <path
                  key={x}
                  d={`M ${x} 0 C ${x + 14} 52, ${x - 12} 128, ${x} 180 L ${x + 6} 180 C ${x - 6} 128, ${x + 20} 52, ${x + 6} 0 Z`}
                  fill="currentColor"
                />
              ))}
            </pattern>
          </defs>
          <rect
            width="1960"
            height="180"
            fill="url(#kinetic-ribbon-stripes)"
          />
        </svg>
      </div>
    </div>
  );
}
