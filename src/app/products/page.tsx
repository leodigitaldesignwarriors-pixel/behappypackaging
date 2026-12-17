import type { Metadata } from "next";
import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/animation/Reveal";
import PlaceholderMedia from "@/components/ui/PlaceholderMedia";
import PillButton from "@/components/ui/PillButton";
import ProductsExplorer from "@/components/sections/ProductsExplorer";
import JsonLd from "@/components/seo/JsonLd";
import { products, categoryGroups } from "@/data/products";
import { siteConfig } from "@/data/site";
import { breadcrumbSchema, itemListSchema } from "@/lib/schema";

// This page is a server component on purpose. It used to be `"use client"` wrapped in
// <Suspense fallback={null}>, which meant the prerendered HTML for the single most
// commercially important category page contained no h1, no copy and not one link to
// any of the ten product pages.
export const metadata: Metadata = {
  title: "Custom Packaging Products — All 10 Categories",
  description:
    `Folding cartons, corrugated, rigid boxes, displays, labels and stickers, box inserts, paper ` +
    `shopping bags, mailer bags, pouches and eco-friendly packaging — built to your dimensions from a ` +
    `${siteConfig.moq}-unit minimum, delivered in ${siteConfig.turnaround.min}–${siteConfig.turnaround.max} days.`,
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <>
      <JsonLd
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Products", path: "/products" },
          ]),
          itemListSchema(
            products.map((product) => ({ name: product.name, path: `/products/${product.slug}` })),
          ),
        ]}
      />

      {/* Split hero — bento thumbnail grid instead of a full-bleed banner */}
      <section className="bg-off-white pb-4 pt-14 sm:pt-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          <Reveal stagger={0.08}>
            <p className="mb-4 inline-block rounded-full bg-yellow px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-black">
              Products
            </p>
            <h1 className="font-heading text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
              Every packaging format, one dieline library.
            </h1>
            <p className="mt-4 max-w-md text-base text-stone sm:text-lg">
              Ten categories, built to your product&apos;s exact dimensions — browse by type or by industry.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-full border-2 border-black/10 px-4 py-1.5 text-xs font-semibold text-ink">
                {products.length} categories
              </span>
              <span className="rounded-full border-2 border-black/10 px-4 py-1.5 text-xs font-semibold text-ink">
                {siteConfig.industries.length} industries served
              </span>
              <span className="rounded-full border-2 border-black/10 px-4 py-1.5 text-xs font-semibold text-ink">
                {siteConfig.moq}-unit minimum
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="grid grid-cols-2 gap-3">
            <div className="col-span-2 row-span-1">
              <PlaceholderMedia
                label={products[2].name}
                aspect="aspect-[16/9]"
                rounded="rounded-2xl"
                tone="dark"
                src={`/images/products/${products[2].slug}/thumbnail.png`}
              />
            </div>
            <PlaceholderMedia
              label={products[0].name}
              aspect="aspect-square"
              rounded="rounded-2xl"
              src={`/images/products/${products[0].slug}/thumbnail.png`}
            />
            <PlaceholderMedia
              label={products[6].name}
              aspect="aspect-square"
              rounded="rounded-2xl"
              src={`/images/products/${products[6].slug}/thumbnail.png`}
            />
          </Reveal>
        </div>
      </section>

      {/* Intro copy — what the range actually covers and how it is made */}
      <section className="mx-auto max-w-3xl px-4 pt-14 sm:px-6 lg:px-8">
        <Reveal stagger={0.06} className="space-y-4 text-base leading-relaxed text-stone sm:text-lg">
          <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            One factory, ten packaging formats
          </h2>
          <p>
            Everything on this page is printed in our own facility in {siteConfig.facility.city},{" "}
            {siteConfig.facility.country} — printing, lamination, foiling, die-cutting, gluing and assembly
            under one roof, rather than brokered out to whoever has press time. That is what lets us quote a{" "}
            {siteConfig.moq}-unit run per design and still deliver{" "}
            {siteConfig.turnaround.min}–{siteConfig.turnaround.max} days door-to-door from artwork approval.
          </p>
          <p>
            Every category is made to your product&apos;s exact dimensions, not pulled from a stock-size list.
            We build the dieline, send you a proof, and keep the file so a reorder matches the first run. If
            you are not sure which format fits — a folding carton, a corrugated mailer or a rigid box — the
            comparison is on each product page, and a{" "}
            <Link href="/samples" className="font-semibold text-ink underline decoration-yellow decoration-2 underline-offset-4">
              ${siteConfig.samples.printedSmall.price} sample
            </Link>{" "}
            settles it faster than any spec sheet.
          </p>
        </Reveal>
      </section>

      <ProductsExplorer />

      {/* A plain, crawlable directory of every product page, grouped by category.
          Server-rendered and JavaScript-free, so every one of the ten product pages
          has a direct internal link from this hub no matter what the client does. */}
      <section className="border-t border-black/5 bg-off-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-8 max-w-xl">
            <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              All packaging categories
            </h2>
            <p className="mt-3 text-base text-stone">
              Every format we make, with what it is usually used for.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {categoryGroups.map((group) => {
              const inGroup = products.filter((product) => product.category === group.group);
              if (inGroup.length === 0) return null;
              return (
                <div key={group.group}>
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-yellow-dim">
                    {group.label}
                  </h3>
                  <ul className="mt-4 space-y-4">
                    {inGroup.map((product) => (
                      <li key={product.slug}>
                        <Link
                          href={`/products/${product.slug}`}
                          data-cursor="View"
                          className="group flex items-start gap-1.5"
                        >
                          <span>
                            <span className="font-heading text-base font-bold text-ink transition-colors group-hover:text-yellow-dim">
                              {product.name}
                            </span>
                            <span className="mt-1 block text-sm leading-relaxed text-stone">
                              {product.tagline}
                            </span>
                          </span>
                          <CaretRight
                            size={12}
                            weight="bold"
                            className="mt-1.5 shrink-0 text-stone transition-transform group-hover:translate-x-0.5"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="mt-12">
            <PillButton href="/get-a-quote" variant="black" size="lg" cursorText="Quote">
              Get a Free Quote
            </PillButton>
          </div>
        </div>
      </section>
    </>
  );
}
