import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { CAPABILITIES } from "@/data/company";

function CapabilityIcon({ id }: { id: string }) {
  if (id === "custom-software") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-5 w-5 text-signal"
      >
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 8l-2 8" />
      </svg>
    );
  }
  if (id === "technical-consultancy") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-5 w-5 text-signal"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </svg>
    );
  }
  if (id === "cloud-systems") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-5 w-5 text-signal"
      >
        <rect x="3" y="4" width="18" height="6" rx="1.5" />
        <rect x="3" y="14" width="18" height="6" rx="1.5" />
        <circle cx="7" cy="7" r="1" fill="currentColor" />
        <circle cx="7" cy="17" r="1" fill="currentColor" />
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
      className="h-5 w-5 text-signal"
    >
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
    </svg>
  );
}

export function CapabilitiesSection() {
  return (
    <Section id="capabilities" surface="dark" className="bg-crosshair-grid">
      <Reveal>
        <SectionHeader
          eyebrow="Our Services"
          title="Practical digital & IT solutions for your business."
          description="Every engagement is led directly by our senior team—combining clean design, dependable operations, and transparent delivery."
        />
      </Reveal>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {CAPABILITIES.map((cap, idx) => (
          <Reveal key={cap.id} delayMs={idx * 80}>
            <SpotlightCard className="h-full p-6 sm:p-8">
              <article className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-line pb-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-signal/25 bg-signal-soft">
                      <CapabilityIcon id={cap.id} />
                    </span>
                    <span className="rounded-full border border-line bg-surface-card px-3 py-1 font-mono text-[11px] text-light-muted">
                      {cap.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-light">
                    {cap.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-light-muted">
                    {cap.summary}
                  </p>
                </div>

                <ul className="mt-6 space-y-2.5 border-t border-line pt-5">
                  {cap.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-light/90"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 font-mono text-xs font-bold text-emerald"
                      >
                        ✓
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
