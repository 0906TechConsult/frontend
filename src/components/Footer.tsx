import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Flex } from "@/components/ui/Flex";
import { COMPANY_PROFILE, NAV_ROUTES } from "@/data/company";

export function Footer() {
  return (
    <footer className="border-t border-line bg-canvas py-14 text-light transition-colors duration-300">
      <Container>
        <div className="grid gap-10 border-b border-line pb-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-mono text-xs uppercase tracking-widest text-light">
              0906 TECHNOLOGIES
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-light-muted">
              Helping growing organizations and enterprises build dependable
              digital platforms, streamline operations, and scale their IT
              experience.
            </p>
            <p className="mt-3 text-xs text-light-muted">
              {COMPANY_PROFILE.cityRegion}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-xs uppercase tracking-wider text-light-muted">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5">
              {NAV_ROUTES.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="text-sm text-light/85 transition-colors hover:text-light"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-light-muted">
              Direct Contact
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${COMPANY_PROFILE.email}`}
                  className="font-mono text-xs font-medium text-light underline underline-offset-4 hover:text-signal"
                >
                  {COMPANY_PROFILE.email}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY_PROFILE.phoneHref}
                  className="font-mono text-xs text-light-muted hover:text-light"
                >
                  {COMPANY_PROFILE.phone}
                </a>
              </li>
              <li className="text-xs text-light-muted">
                CAC Registered Business (BN {COMPANY_PROFILE.bnNumber})
              </li>
            </ul>
          </div>
        </div>

        <Flex
          align="center"
          justify="between"
          wrap
          gap="md"
          className="mt-8 font-mono text-xs text-light-muted"
        >
          <Flex align="center" gap="xs">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald"
            />
            <span>Available for new business partnerships</span>
          </Flex>
          <p>© 2026 {COMPANY_PROFILE.name}. All rights reserved.</p>
        </Flex>
      </Container>
    </footer>
  );
}
