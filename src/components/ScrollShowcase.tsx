"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Section, SectionHeader } from "@/components/ui/Section";

const HELP_AREAS = [
  { no: "01", label: "Strategy & discovery", title: "Find the opportunity", text: "We work with you to understand the business, the people you serve, and where better technology can make a difference." },
  { no: "02", label: "Technology advisory", title: "Choose the right path", text: "Get a clear recommendation and practical roadmap shaped around your goals, budget, and the way your team works." },
  { no: "03", label: "Digital products", title: "Bring the idea to life", text: "We design and build useful digital products, business platforms, and connected services ready for real people to use." },
  { no: "04", label: "Automation & integration", title: "Make work flow better", text: "Connect the tools you already use and simplify repetitive tasks, so your people can focus on work that matters." },
];

export function ScrollShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = sectionRef.current?.querySelectorAll<HTMLElement>(".help-area");
    if (!items) return;
    if (!("IntersectionObserver" in window)) return;
    items.forEach((item) => item.classList.add("is-pending"));
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.18 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  return (
    <Section id="showcase" surface="dark" className="help-section">
      <div className="help-heading">
        <SectionHeader eyebrow="How we help" title="Technology should move your business forward." description="From the first question to a solution your team can rely on, we make technology decisions clearer and turn good ideas into practical results." />
        <Link href="/capabilities" className="help-link">Explore our services <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="help-feature">
        <div className="help-feature__image" role="img" aria-label="A collaborative team bringing a business idea to life">
          <span className="help-feature__image-label">IDEAS, PEOPLE, PROGRESS</span>
        </div>
        <div className="help-feature__areas" ref={sectionRef}>
          {HELP_AREAS.map((area) => (
            <article className="help-area" key={area.no}>
              <span className="help-area__glyph" aria-hidden="true">
                {area.no === "01" ? <svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 10.5h5M10.5 8v5"/></svg> : area.no === "02" ? <svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h16M7 15l4-4 3 2 6-7"/><path d="M16 6h4v4"/></svg> : area.no === "03" ? <svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h4"/></svg> : <svg viewBox="0 0 24 24"><path d="M7 7h10a4 4 0 0 1 0 8H8a3 3 0 0 1 0-6h9"/><path d="m13 4 4 3-4 3m-2 10-4-3 4-3"/></svg>}
              </span>
              <div><p className="help-area__label">{area.label}</p><h3>{area.title}</h3><p className="help-area__text">{area.text}</p></div>
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}
