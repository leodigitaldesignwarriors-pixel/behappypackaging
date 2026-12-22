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
    "Browse custom folding cartons, rigid and corrugated boxes, displays, labels, bags and pouches. 300-unit minimums, free design support, 12–15 day delivery to USA, UK & Canada.",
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

      <ProductsExplorer />
    </>
  );
}
