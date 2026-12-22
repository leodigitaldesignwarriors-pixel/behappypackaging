import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/animation/Reveal";
import GetAQuoteContent from "@/components/forms/GetAQuoteContent";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/seo";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = pageMetadata({
  title: "Get a Custom Packaging Quote",
  description:
    "Request a custom packaging manufacturing quote, design services quote or sample from $150. Low 300-unit minimums, pricing back within one business day.",
  path: "/get-a-quote",
});

export default function GetAQuotePage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Get a Quote", path: "/get-a-quote" },
        ])}
      />
      <section className="bg-ink py-24 text-off-white sm:py-32">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-yellow">Get a Quote</p>
            <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
              Get a custom packaging quote.
            </h1>
            <p className="mx-auto mt-3 max-w-md text-off-white/70">
              Tell us what you need — we&apos;ll follow up with pricing within one business day. Minimum order
              is just {siteConfig.moq} units, with 12–15 day door-to-door delivery.
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-off-white/60">
              Not sure which format fits? Browse our{" "}
              <Link href="/products" className="font-semibold text-off-white underline decoration-yellow decoration-2 underline-offset-2">
                custom packaging products
              </Link>{" "}
              or start with a{" "}
              <Link href="/samples" className="font-semibold text-off-white underline decoration-yellow decoration-2 underline-offset-2">
                sample from $150
              </Link>
              .
            </p>
          </Reveal>
          <GetAQuoteContent />
        </div>
      </section>
    </>
  );
}
