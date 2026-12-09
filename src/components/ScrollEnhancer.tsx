"use client";

import { useEffect } from "react";

export function ScrollEnhancer() {
  useEffect(() => {
    const prefersMotion = window.matchMedia(
      "(prefers-reduced-motion: no-preference)"
    ).matches;

    const supportsScrollTimeline = CSS.supports(
      "(animation-timeline: scroll()) and (animation-range: 0% 100%)"
    );
    const supportsViewTimeline = CSS.supports(
      "(animation-timeline: view()) and (animation-range: entry)"
    );

    let cleanupScroll: (() => void) | undefined;
    if (!supportsScrollTimeline) {
      const updateProgress = () => {
        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        doc.style.setProperty("--scroll-progress", ratio.toFixed(4));
      };
      updateProgress();
      window.addEventListener("scroll", updateProgress, { passive: true });
      window.addEventListener("resize", updateProgress, { passive: true });
      cleanupScroll = () => {
        window.removeEventListener("scroll", updateProgress);
        window.removeEventListener("resize", updateProgress);
      };
    }

    let observer: IntersectionObserver | undefined;
    if (prefersMotion && !supportsViewTimeline) {
      const targets = document.querySelectorAll<HTMLElement>(".reveal-on-scroll");
      targets.forEach((el) => el.classList.add("reveal-fallback-pending"));

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.remove("reveal-fallback-pending");
              entry.target.classList.add("reveal-fallback-visible");
              observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );

      targets.forEach((el) => observer?.observe(el));
    }

    return () => {
      cleanupScroll?.();
      observer?.disconnect();
    };
  }, []);

  return null;
}
