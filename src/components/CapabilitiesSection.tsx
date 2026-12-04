import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { CAPABILITIES } from "@/data/company";

const SERVICE_IMAGES = [
  "photo-1559028006-448665bd7c7f",
  "photo-1552664730-d307ca884978",
  "photo-1556761175-b413da4baf72",
  "photo-1516321318423-f06f85e504b3",
];

function CapabilityIcon({ id }: { id: string }) {
  if (id === "custom-software") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-5 w-5 text-ink"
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
        className="h-5 w-5 text-ink"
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
        className="h-5 w-5 text-ink"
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
      className="h-5 w-5 text-ink"
    >
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
    </svg>
  );
}

export function CapabilitiesSection() {
  return (
    <Section
      id="capabilities"
      surface="light"
      className="bg-engineering-grid-light"
    >
      <Reveal>
        <SectionHeader
          theme="light"
          eyebrow="What we do"
          title="The right technology starts with the right question."
          description="We help you understand the opportunity first, then bring together the advice, design, and delivery your business needs."
        />
      </Reveal>

      <div className="capability-grid mt-12 grid gap-5 md:grid-cols-2">
        {CAPABILITIES.map((cap, idx) => (
          <Reveal key={cap.id} delayMs={idx * 80}>
            <SpotlightCard theme="light" className="capability-card h-full p-6 sm:p-8">
              <article className="flex h-full flex-col justify-between">
                <div className="capability-card__image" style={{ backgroundImage: `url(https://images.unsplash.com/${SERVICE_IMAGES[idx]}?auto=format&fit=crop&w=1000&q=80)` }} aria-hidden="true" />
                <div>
                  <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink/15 bg-signal">
                        <CapabilityIcon id={cap.id} />
                      </span>
                      <span className="font-mono text-xs font-semibold text-ink">
                        {cap.index}
                      </span>
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-[.14em] text-blue-700">{cap.file}</span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink">
                    {cap.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {cap.summary}
                  </p>
                </div>

                <ul className="mt-6 space-y-2.5 border-t border-ink/10 pt-5">
                  {cap.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-ink/90"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1 font-mono text-xs font-bold text-emerald"
                      >
                        &gt;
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
