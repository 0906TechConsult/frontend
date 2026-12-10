import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { CLIENT_PARTNERS, TRUST_HIGHLIGHTS } from "@/data/company";

export function PartnersTestimonialsSection() {
  return (
    <Section id="partners" surface="dark" className="bg-crosshair-grid">
      {/* Clients & Ecosystem Partners */}
      <Reveal>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            eyebrow="Clients & Ecosystem"
            title="Trusted partnerships & proven infrastructure."
            description="Serving ambitious businesses like Dexta Africa on modern, enterprise-grade cloud and web platforms."
          />
          <ButtonLink href="/contact" variant="outline" size="md">
            Become a partner &rarr;
          </ButtonLink>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CLIENT_PARTNERS.map((partner, idx) => (
          <Reveal key={partner.name} delayMs={idx * 70}>
            <SpotlightCard className="h-full p-5 sm:p-6">
              <p className="font-mono text-[10px] uppercase tracking-widest text-signal">
                {partner.category}
              </p>
              <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-light">
                {partner.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-light-muted sm:text-sm">
                {partner.summary}
              </p>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>

      {/* Client Confidence & Feedback */}
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {TRUST_HIGHLIGHTS.map((item, idx) => (
          <Reveal key={item.attribution} delayMs={idx * 90}>
            <figure className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
              <div>
                <span className="inline-block rounded-full border border-signal/30 bg-signal-soft px-3 py-1 font-mono text-[11px] font-semibold text-signal">
                  {item.tag}
                </span>
                <blockquote className="mt-5 text-base leading-relaxed font-medium text-light sm:text-lg">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>
              <figcaption className="mt-6 flex items-center justify-between border-t border-line pt-4">
                <div>
                  <p className="text-sm font-semibold text-light">
                    {item.attribution}
                  </p>
                  <p className="text-xs text-light-muted">{item.role}</p>
                </div>
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald"
                />
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
