import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { siteContent } from "@/content/site";
import { PageShell } from "@/components/layout/PageShell";
import { Timetable } from "@/components/timetable/Timetable";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";

const { timetable } = siteContent.pages;

export const metadata: Metadata = pageMetadata({
  title: timetable.meta.title,
  description: timetable.meta.description,
  path: "/timetable",
});

export default function TimetablePage() {
  return (
    <PageShell>
      <PageHero {...timetable.hero} />
      <Timetable variant="timetable" />
      <section className="py-8">
        <Container>
          <p className="text-body text-charcoal/75">{timetable.newcomerNote}</p>
        </Container>
      </section>
      <section className="border-t border-taupe/30 py-10">
        <Container>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {timetable.helpLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-body text-rose hover:text-rose/80">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </PageShell>
  );
}
