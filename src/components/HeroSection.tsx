import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function HeroSection() {
  return (
    <section id="overview" className="hero-stage relative isolate overflow-hidden border-b border-white/10 bg-canvas text-light">
      <div className="hero-stage__grid" aria-hidden="true" />
      <div className="hero-stage__glow" aria-hidden="true" />
      <Container className="relative py-20 sm:py-28 lg:py-32">
        <div className="max-w-5xl">
          <p className="hero-eyebrow">BUSINESS, MEET WHAT’S NEXT</p>
          <h1 className="hero-title mt-6 text-5xl font-medium leading-[.98] tracking-[-.06em] text-white sm:text-6xl lg:text-8xl">
            We turn ideas into <span>what’s next.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-7 text-blue-50/85 sm:text-xl sm:leading-8">
            We bridge the gap between business and technology—helping you find the right tools, make confident decisions, and turn opportunity into something real.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4">
            <ButtonLink href="/contact" variant="primary" size="lg" rightIcon={<span aria-hidden="true">↗</span>}>Start a conversation</ButtonLink>
            <ButtonLink href="/capabilities" variant="outline" size="lg">What we do</ButtonLink>
          </div>
          <a href="#showcase" className="hero-scroll-link mt-8 inline-flex items-center gap-3 text-sm text-white/75 transition-colors hover:text-white"><span className="hero-scroll-link__icon" aria-hidden="true">↓</span>Discover how we help</a>
        </div>
      </Container>
    </section>
  );
}
