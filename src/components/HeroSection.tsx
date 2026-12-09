import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { KineticPillarBand } from "@/components/ui/KineticPillarBand";
import { COMPANY_PROFILE } from "@/data/company";

const HERO_PILLARS = [
  { label: "SERVICES", value: "Digital & IT Solutions" },
  { label: "FOCUS", value: "Reliable & Scalable" },
  { label: "APPROACH", value: "Direct & Transparent" },
  { label: "LOCATION", value: "Lagos • Global" },
] as const;

export function HeroSection() {
  return (
    <section
      id="overview"
      className="relative flex min-h-[calc(100svh-4.5rem)] flex-col justify-between overflow-hidden bg-signal text-ink"
    >
      <Container className="relative flex flex-1 flex-col justify-end pt-10 pb-8 sm:pt-16 sm:pb-10">
        {/* Main Asymmetric 2-Column Editorial Hero */}
        <div className="my-auto py-8 sm:py-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            {/* Left: Masked Line-by-Line Animated Headline */}
            <div className="lg:col-span-7">
              <h1 className="text-[2.85rem] leading-[0.95] font-bold tracking-[-0.04em] text-ink sm:text-[4.35rem] lg:text-[5.25rem]">
                <span className="block overflow-hidden pb-1">
                  <span className="text-mask-line-1 block">Software &amp;</span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span className="text-mask-line-2 block">IT consultancy</span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span className="text-mask-line-3 block">built to scale.</span>
                </span>
              </h1>
            </div>

            {/* Right: Direct Value Prop + Pill CTAs */}
            <div className="hero-stagger-3 lg:col-span-5 lg:pb-1">
              <p className="max-w-sm text-base leading-relaxed font-medium text-ink/85 sm:text-[17px]">
                Custom software, digital platforms, and dependable IT
                consultancy—helping businesses operate smarter and grow with
                confidence.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/contact"
                  className="btn-shine inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-light transition-transform duration-200 hover:-translate-y-0.5 hover:bg-ink/90 sm:w-auto"
                >
                  <span>Do business with us</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>

                <a
                  href={COMPANY_PROFILE.phoneHref}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-ink/25 bg-transparent px-5 py-3 font-mono text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-ink/5 sm:w-auto"
                >
                  <span>{COMPANY_PROFILE.phone}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 4-Column Spec Strip */}
        <dl className="hero-stagger-4 grid grid-cols-2 gap-y-3 border-t border-ink/15 pt-6 md:grid-cols-4">
          {HERO_PILLARS.map((item, idx) => (
            <div
              key={item.label}
              className={`py-1 sm:py-2 ${
                idx > 0 ? "md:border-l md:border-ink/15 md:pl-6" : ""
              } ${idx % 2 === 1 ? "border-l border-ink/15 pl-4 md:pl-6" : "pr-3"}`}
            >
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink/60">
                {item.label}
              </dt>
              <dd className="mt-1 text-sm font-bold tracking-tight text-ink sm:text-base">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* Full-Height Slow-Rippling S-Curve Ribbon Band */}
      <KineticPillarBand />
    </section>
  );
}
