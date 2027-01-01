import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/animation/Reveal";
import PlaceholderMedia from "@/components/ui/PlaceholderMedia";
import ProductsExplorer from "@/components/products/ProductsExplorer";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/seo";
import { products } from "@/data/products";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = pageMetadata({
  title: "Custom Packaging Products & Boxes",
  description:
    "Browse custom folding cartons, rigid and corrugated boxes, displays, labels, bags and pouches. 300-unit minimums, free design support, 12–15 day delivery to USA, UK, Canada & Europe.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
        ])}
      />
      {/* Split hero — bento thumbnail grid instead of a full-bleed banner.
          Rendered on the server (outside the client explorer's Suspense
          boundary) so the H1 and intro copy are in the initial HTML. */}
      <section className="bg-off-white pb-4 pt-14 sm:pt-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          <Reveal stagger={0.08}>
            <p className="mb-4 inline-block rounded-full bg-yellow px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-black">
              Products
            </p>
            <h1 className="font-heading text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
              Custom packaging products for every format.
            </h1>
            <p className="mt-4 max-w-md text-base text-stone sm:text-lg">
              Ten categories, built to your product&apos;s exact dimensions — browse by type or by industry.
              Every category starts at a low {siteConfig.moq}-unit minimum with 12–15 day door-to-door delivery.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-stone">
              Start with{" "}
              <Link href="/products/folding-carton" className="font-semibold text-ink underline decoration-yellow decoration-2 underline-offset-2">
                custom folding cartons
              </Link>
              ,{" "}
              <Link href="/products/rigid" className="font-semibold text-ink underline decoration-yellow decoration-2 underline-offset-2">
                custom rigid boxes
              </Link>{" "}
              or{" "}
              <Link href="/products/corrugated" className="font-semibold text-ink underline decoration-yellow decoration-2 underline-offset-2">
                custom corrugated boxes
              </Link>
              , or explore displays, labels, bags and pouches below.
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
                label={`${products[3].heading} — ${products[3].tagline.toLowerCase()}`}
                aspect="aspect-[16/9]"
                rounded="rounded-2xl"
                tone="dark"
                src={`/images/products/${products[3].slug}/thumbnail.png`}
              />
            </div>
            <PlaceholderMedia
              label={`${products[0].heading} — ${products[0].tagline.toLowerCase()}`}
              aspect="aspect-square"
              rounded="rounded-2xl"
              src={`/images/products/${products[0].slug}/thumbnail.png`}
            />
            <PlaceholderMedia
              label={`${products[7].heading} — ${products[7].tagline.toLowerCase()}`}
              aspect="aspect-square"
              rounded="rounded-2xl"
              src={`/images/products/${products[7].slug}/thumbnail.png`}
            />
          </Reveal>
        </div>
      </section>

      {/* Industry entry points. Each card carries the #industry-<slug> id the
          header/footer links target, so those links land on real content
          (and the explorer below applies the matching filter) instead of
          stranding visitors on the hero. Cosmetic and food have dedicated
          landing pages; the rest filter the grid below. */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Shop by industry
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone sm:text-base">
            Start from your industry and we will show the formats that fit it — every category
            starts at a {siteConfig.moq}-unit minimum with samples from $150.
          </p>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {siteConfig.industries.map((industry) => (
            <div
              key={industry.slug}
              id={`industry-${industry.slug}`}
              className="scroll-mt-28 rounded-2xl border border-black/5 bg-white p-6 shadow-sm"
            >
              <h3 className="font-heading text-lg font-bold text-ink">{industry.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">{industry.blurb}</p>
              <Link
                href={industry.href}
                className="mt-4 inline-block text-sm font-semibold text-ink underline decoration-yellow decoration-2 underline-offset-4 transition-colors hover:text-yellow-dim"
              >
                {industry.href.startsWith("/industries/")
                  ? `Explore ${industry.name.toLowerCase()} packaging`
                  : `See ${industry.name.toLowerCase()} packaging below`}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <ProductsExplorer />
    </>
  );
}
