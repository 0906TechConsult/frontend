import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Flex } from "@/components/ui/Flex";
import { COMPANY_PROFILE, NAV_ROUTES } from "@/data/company";

export function Footer() {
  return (
    <footer className="site-footer border-t border-white/10 bg-canvas py-14 text-light">
      <Container>
        <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-blue-300">Business and technology, connected</p>
            <p className="mt-3 text-sm font-semibold text-light">
              {COMPANY_PROFILE.name}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-light-muted">
              We help businesses find the right technology and turn promising ideas into useful solutions.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-light-muted">
              {COMPANY_PROFILE.cityRegion}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[.14em] text-light-muted">
            Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              {NAV_ROUTES.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="text-sm text-light/80 transition-colors hover:text-blue-300"
                  >
                    {({ "/": "Home", "/capabilities": "What we do", "/architecture": "Our approach", "/company": "About us", "/contact": "Contact" } as Record<string, string>)[route.href]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[.14em] text-light-muted">
              Get in touch
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${COMPANY_PROFILE.email}`}
                  className="text-blue-300 hover:underline"
                >
                  {COMPANY_PROFILE.email}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY_PROFILE.phoneHref}
                  className="text-light/80 hover:text-signal"
                >
                  {COMPANY_PROFILE.phone}
                </a>
              </li>
              <li className="text-light-muted">
                Registered in Nigeria (BN {COMPANY_PROFILE.bnNumber})
              </li>
            </ul>
            <Link href="/registry" className="mt-5 inline-flex text-sm text-light/70 hover:text-blue-300">View business registration ↗</Link>
          </div>
        </div>

        <Flex
          align="center"
          justify="between"
          wrap
          gap="md"
          className="mt-8 text-xs text-light-muted"
        >
          <span>Business and technology, connected.</span>
          <p>
            © 2026 {COMPANY_PROFILE.name}
          </p>
        </Flex>
      </Container>
    </footer>
  );
}
