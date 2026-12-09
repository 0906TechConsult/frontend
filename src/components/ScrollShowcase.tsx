"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";

const SERVICES = [
  {
    category: "Digital Presence", title: "Modern Websites & Customer Portals",
    description: "First impressions matter. We create fast, mobile-ready websites, client portals, and booking platforms that make your business feel credible and easy to work with.",
    tags: ["Company websites", "Client portals", "Mobile ready"], image: "photo-1497366754035-f200968a6e72",
  },
  {
    category: "IT Advisory", title: "Practical IT & Digital Strategy",
    description: "Not sure which software or systems your business needs? Get clear, honest advice to help you invest in tools that support your goals.",
    tags: ["IT roadmaps", "System reviews", "Vendor guidance"], image: "photo-1552664730-d307ca884978",
  },
  {
    category: "Operations & Uptime", title: "Dependable Cloud & System Reliability",
    description: "We set up secure hosting, automated backups, and monitoring to help your digital services stay available and dependable.",
    tags: ["Secure hosting", "Automated backups", "Monitoring"], image: "photo-1497366811353-6870744d04b2",
  },
  {
    category: "Efficiency", title: "Smart Workflow & AI Automation",
    description: "Free your team from repetitive work. We connect business tools and introduce practical automation that gives people more time for meaningful work.",
    tags: ["Workflow sync", "AI assistants", "Less manual work"], image: "photo-1521737711867-e3b97375f902",
  },
];

export function ScrollShowcase() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateProgress = useCallback(() => {
    if (frameRef.current !== null) return;
    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null;
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const bounds = scroller.getBoundingClientRect();
      const scrollable = scroller.offsetHeight - window.innerHeight * 0.84;
      const moved = Math.min(scrollable, Math.max(0, -bounds.top));
      const progress = scrollable > 0 ? moved / scrollable : 0;
      scroller.style.setProperty("--feature-progress", String(progress));
      setActiveIndex(Math.min(SERVICES.length - 1, Math.floor(progress * SERVICES.length)));
    });
  }, []);

  useEffect(() => {
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    };
  }, [updateProgress]);

  const jumpTo = (index: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const bounds = scroller.getBoundingClientRect();
    const start = window.scrollY + bounds.top;
    const range = scroller.offsetHeight - window.innerHeight * 0.84;
    const fraction = index / (SERVICES.length - 1);
    window.scrollTo({ top: start + range * fraction, behavior: "smooth" });
  };

  return (
    <section id="showcase" className="digital-experience">
      <Container>
        <header className="digital-experience__heading">
          <div>
            <p className="digital-experience__eyebrow">Digital &amp; IT Experience</p>
            <h2>Everything your business needs to operate digitally.</h2>
          </div>
          <div className="digital-experience__intro">
            <p>We help ambitious businesses keep technology simple, dependable, and aligned with their goals.</p>
            <Link href="/capabilities" className="digital-experience__link">Explore all services <span aria-hidden="true">↗</span></Link>
          </div>
        </header>

        <div className="digital-experience__scroller" ref={scrollerRef}>
          <div className="digital-experience__sticky">
            <div className="digital-experience__viewport">
              <div className="digital-experience__track">
                {SERVICES.map((service, index) => (
                  <article className={`digital-slide${index === activeIndex ? " is-active" : ""}`} key={service.category}>
                    <div className="digital-slide__image" style={{ backgroundImage: `linear-gradient(0deg,rgba(5,12,21,.24),rgba(5,12,21,.04)),url(https://images.unsplash.com/${service.image}?auto=format&fit=crop&w=1600&q=85)` }} role="img" aria-label={`${service.category} in practice`}>
                      <span>0906 TECHNOLOGIES <span aria-hidden="true">/</span> {service.category}</span>
                    </div>
                    <div className="digital-slide__copy">
                      <p className="digital-slide__category">{service.category}</p>
                      <h3>{service.title}</h3>
                      <p className="digital-slide__description">{service.description}</p>
                      <ul className="digital-slide__tags" aria-label={`${service.category} includes`}>
                        {service.tags.map((tag) => <li key={tag}>{tag}</li>)}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div className="digital-experience__controls" aria-label="Choose a service">
              <span className="digital-experience__hint">Scroll to explore</span>
              <div className="digital-experience__steps">
                {SERVICES.map((service, index) => (
                  <button key={service.category} type="button" aria-label={`Show ${service.category}`} aria-current={activeIndex === index ? "step" : undefined} onClick={() => jumpTo(index)}>
                    <i />
                  </button>
                ))}
              </div>
              <span className="visually-hidden" aria-live="polite">Showing {SERVICES[activeIndex].category}</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
