import Link from "next/link";
import { CaretRight, Clock, Package, Tag } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/animation/Reveal";
import PlaceholderMedia from "@/components/ui/PlaceholderMedia";
import PillButton from "@/components/ui/PillButton";
import FAQAccordion from "@/components/ui/FAQAccordion";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { siteConfig } from "@/data/site";
import type { IndustryLanding } from "@/data/industries";

export default function IndustryLandingPage({ industry }: { industry: IndustryLanding }) {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Products", path: "/products" },
            { name: industry.h1, path: industry.path },
          ]),
          serviceSchema({
            name: industry.h1,
            description: industry.description,
            path: industry.path,
          }),
          faqSchema(industry.faqs),
        ]}
      />

      <div className="border-b border-black/5 bg-off-white">
        <div className="mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-4 text-xs font-medium text-stone sm:px-6 lg:px-8">
          <Link href="/products" className="transition-colors hover:text-ink">
            Products
          </Link>
          <CaretRight size={10} />
          <span className="rounded-full bg-yellow/30 px-2 py-0.5 text-yellow-dim">Industries</span>
          <CaretRight size={10} />
          <span className="text-ink">{industry.name}</span>
        </div>
      </div>

      <section className="bg-off-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal stagger={0.08}>
            <p className="mb-4 inline-block rounded-full bg-yellow px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-black">
              {industry.eyebrow}
            </p>
            <h1 className="font-heading text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
              {industry.h1}
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-stone sm:text-base">
              {industry.intro}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <span className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink">
                <Package size={14} className="text-yellow-dim" />
                {siteConfig.moq}-unit minimum
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink">
                <Clock size={14} className="text-yellow-dim" />
                {siteConfig.turnaround.min}–{siteConfig.turnaround.max} day delivery
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink">
                <Tag size={14} className="text-yellow-dim" />
                Samples from $150
              </span>
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <PillButton href="/get-a-quote" variant="yellow" size="lg" cursorText="Quote">
                Get a Free Quote
              </PillButton>
              <PillButton href="/samples" variant="outline" size="lg" cursorText="Samples">
                Request a Sample
              </PillButton>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <PlaceholderMedia
              label={industry.heroAlt}
              aspect="aspect-[4/3]"
              rounded="rounded-3xl"
              src={industry.heroImage}
              priority
            />
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          {industry.sections.map((section) => (
            <Reveal key={section.heading}>
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {section.heading}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone sm:text-base">{section.body}</p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm font-semibold text-ink underline decoration-yellow decoration-2 underline-offset-4 transition-colors hover:text-yellow-dim"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-off-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Guides for {industry.name.toLowerCase()} brands
            </h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {industry.guides.map((guide) => (
                <li key={guide.href}>
                  <Link
                    href={guide.href}
                    className="inline-block rounded-full border-2 border-black/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-yellow"
                  >
                    {guide.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.4fr]">
            <Reveal>
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Frequently asked questions
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-stone sm:text-base">
                Still deciding on a structure? Tell us what you are packaging and we will recommend
                the right format — or call us at {siteConfig.contact.phone}.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <PillButton href="/get-a-quote" variant="yellow" size="lg" cursorText="Quote">
                  Get a Free Quote
                </PillButton>
                <PillButton href="/samples" variant="outline" size="lg" cursorText="Samples">
                  Samples from $150
                </PillButton>
              </div>
            </Reveal>
            <FAQAccordion items={industry.faqs} />
          </div>
        </div>
      </section>
    </>
  );
}
