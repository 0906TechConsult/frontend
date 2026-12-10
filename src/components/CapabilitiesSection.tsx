import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { CAPABILITIES } from "@/data/company";
import { cn } from "@/lib/cn";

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

      <div className="mt-12 space-y-8 sm:space-y-10">
        {CAPABILITIES.map((cap, idx) => {
          const isReversed = idx % 2 === 1;
          return (
            <Reveal key={cap.id} delayMs={idx * 60}>
              <article className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-colors duration-300 hover:border-line-strong">
                <div className="grid lg:grid-cols-12">
                  {/* Editorial Visual Column */}
                  <div
                    className={cn(
                      "relative aspect-16/10 w-full overflow-hidden bg-surface-card lg:col-span-6 lg:aspect-auto lg:min-h-92",
                      isReversed && "lg:order-2"
                    )}
                  >
                    <Image
                      src={cap.image}
                      alt={cap.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-[#09090b]/60 via-transparent to-transparent"
                    />
                    <span className="absolute top-4 left-4 rounded-full border border-white/20 bg-[#09090b]/75 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                      {cap.tag}
                    </span>
                  </div>

                  {/* User-Centric Content Column */}
                  <div
                    className={cn(
                      "flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10",
                      isReversed && "lg:order-1"
                    )}
                  >
                    <div>
                      <p className="font-mono text-[11px] font-medium text-signal">
                        {cap.idealFor}
                      </p>
                      <h3 className="mt-2.5 text-2xl font-semibold tracking-tight text-light sm:text-[1.75rem]">
                        {cap.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                        {cap.summary}
                      </p>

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
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-signal transition-colors hover:underline"
                      >
                        <span>Discuss {cap.tag}</span>
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                      <span className="text-xs text-light-muted">
                        Tailored to your business
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
