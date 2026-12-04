import Link from "next/link";
import { Section, SectionHeader } from "@/components/ui/Section";

const STEPS = [
  { n: "01", title: "Tell us what you want to change", text: "We start with your goals, the people you serve, and the challenges your business is facing." },
  { n: "02", title: "Get a clear recommendation", text: "Together, we identify the right opportunity and choose a practical technology approach." },
  { n: "03", title: "Build it together", text: "We bring the solution to life with regular updates, useful feedback, and a focus on what works." },
  { n: "04", title: "Grow with confidence", text: "Your team gets a solution they can use, understand, and build on as the business grows." },
];

export function ArchitectureWorkspace() {
  return (
    <Section surface="dark-elevated" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="relative grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
        <div>
          <SectionHeader eyebrow="Our approach" title="A clear path from challenge to change." description="You don’t need to arrive with a technical plan. Bring us the opportunity or problem, and we’ll help you figure out what makes sense." />
          <Link href="/contact" className="mt-7 inline-flex min-h-11 items-center font-semibold text-blue-300 hover:text-white">Start with a conversation <span className="ml-2" aria-hidden="true">↗</span></Link>
        </div>
        <ol className="divide-y divide-white/10 border-y border-white/10">
          {STEPS.map((step) => (
            <li key={step.n} className="grid gap-3 py-6 sm:grid-cols-[3rem_1fr] sm:gap-5">
              <span className="font-mono text-sm text-blue-300">{step.n}</span>
              <div><h3 className="text-lg font-semibold text-light sm:text-xl">{step.title}</h3><p className="mt-2 max-w-xl text-sm leading-6 text-light-muted">{step.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
