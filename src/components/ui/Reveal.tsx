"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type RevealCallback = () => void;

let sharedObserver: IntersectionObserver | null = null;
const callbackMap = new WeakMap<Element, RevealCallback>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined") return null;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = callbackMap.get(entry.target);
            if (cb) {
              cb();
              callbackMap.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );
  }
  return sharedObserver;
}

interface RevealProps {
  delayMs?: number;
  className?: string;
  children: ReactNode;
}

export function Reveal({ delayMs = 0, className, children }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const observer = getSharedObserver();
    if (!observer) return;

    callbackMap.set(el, () => setVisible(true));
    observer.observe(el);

    return () => {
      callbackMap.delete(el);
      observer.unobserve(el);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={cn(
        "motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:blur-none transition-all duration-700 ease-out will-change-transform",
        visible
          ? "translate-y-0 scale-100 opacity-100 blur-none"
          : "translate-y-6 scale-[0.985] opacity-0 blur-[2px]",
        className
      )}
    >
      {children}
    </div>
  );
}
