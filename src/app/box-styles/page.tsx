import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, breadcrumbSchema, faqSchema, baseUrl } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import PillButton from "@/components/ui/PillButton";
import BoxStylesGrid from "@/components/products/BoxStylesGrid";
import { boxStyles } from "@/data/boxStyles";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = pageMetadata({
  title: "Box Styles: 30 Custom Box Types",
  description: `Compare ${boxStyles.length} custom box styles with drawings: tuck end, cake, double wall, display, gable, sleeve and more. Any size, from ${siteConfig.moq} units.`,
  path: "/box-styles",
});

const faqs = [
  {
    question: "What do L, W and H mean on the drawings?",
    answer:
      "L is the length, W is the width and H is the height. Give the inside sizes in that order when you ask for a quote, so your product fits.",
  },
  {
    question: "Can I order any of these styles in my own size?",
    answer: `Yes. Every style is made to your size and printed with your design, from ${siteConfig.moq} units.`,
  },
  {
    question: "Which box style is best for shipping?",
    answer:
      "Mailer boxes and double wall styles in corrugated board are the usual choice for shipping. Tuck end cartons are made for the shelf and should travel inside a shipping box.",
  },
  {
    question: "What if my box style is not on this page?",
    answer: "Send us a photo or a sketch with your quote request and we will tell you how it can be made.",
  },
];

export default function BoxStylesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Box Styles", path: "/box-styles" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Custom box styles",
          numberOfItems: boxStyles.length,
          itemListElement: boxStyles.map((style, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: style.name,
            url: `${baseUrl}/box-styles#${style.slug}`,
          })),
        }}
      />
      <JsonLd data={faqSchema(faqs)} />

      <section className="bg-yellow">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-ink/80">
            <Link href="/" className="underline-offset-4 hover:underline">
              Home
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span aria-current="page" className="font-semibold text-ink">
              Box Styles
            </span>
          </nav>
          <h1 className="mt-6 max-w-3xl font-heading text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Find your box by style.
          </h1>
          <p className="mt-4 max-w-xl text-base text-ink/80 sm:text-lg">
            {boxStyles.length} box types, each with a drawing that shows how it opens. Pick one, send us your length,
            width and height, and we make it in your size with your print.
          </p>
        </div>
      </section>

      <BoxStylesGrid />

      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Questions about box styles
        </h2>
        <dl className="mt-6 divide-y divide-black/10 border-y border-black/10">
          {faqs.map((faq) => (
            <div key={faq.question} className="py-5">
              <dt className="font-heading text-base font-bold text-ink sm:text-lg">{faq.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-stone sm:text-base">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-ink text-off-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h2 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Not sure which style fits?</h2>
            <p className="mt-2 max-w-xl text-sm text-off-white/80 sm:text-base">
              Tell us what goes inside and how it is sold or shipped. We will suggest a style and send you a price.
            </p>
          </div>
          <PillButton href="/get-a-quote" variant="yellow" size="lg" cursorText="Quote">
            Get a Quote
          </PillButton>
        </div>
      </section>
    </>
  );
}
