// /llms.txt — one authoritative, machine-readable home for the facts a model
// would otherwise have to infer from marketing copy. Generated from siteConfig,
// so it can never contradict the pages.
import { products } from "@/data/products";
import { blogPosts } from "@/data/blog";
import { siteConfig } from "@/data/site";

export const dynamic = "force-static";

const SITE = `https://${siteConfig.canonicalHost}`;

export function GET() {
  const body = `# ${siteConfig.name}

> Custom packaging manufacturer and design studio. We print in our own facility in ${siteConfig.facility.city}, ${siteConfig.facility.country} and ship door-to-door to the ${siteConfig.shipsTo.join(", ")}.

## Canonical facts

- Company: ${siteConfig.name}
- Website: ${SITE}
- Founded: ${siteConfig.foundedYear}
- Manufacturing: own printing facility in ${siteConfig.facility.city}, ${siteConfig.facility.region}, ${siteConfig.facility.country} — printing, lamination, foiling, die-cutting, gluing and assembly in-house
- Minimum order quantity: ${siteConfig.moq} units per design
- Production and delivery: ${siteConfig.turnaround.min}–${siteConfig.turnaround.max} days door-to-door, counted from final artwork approval
- Ships to: ${siteConfig.shipsTo.join(", ")}
- Shipping partners: ${siteConfig.shippingPartners.join(", ")}
- Most US clients: ${siteConfig.primaryMarket}
- Samples: $${siteConfig.samples.printedSmall.price} printed sample on small-format boxes; $${siteConfig.samples.paperLarge.price} unprinted paper and material sample on large-format boxes
- Payment: ${siteConfig.paymentMethods}
- Design service: structural and dieline design, brand application, 3D renders and prototyping, available with or without manufacturing
- Design turnaround: about one week from brief to final artwork; an accurate quotation is given once the design is finalised
- Contact: ${siteConfig.contact.email} · ${siteConfig.contact.phone}

## Products

${products.map((p) => `- [${p.name}](${SITE}/products/${p.slug}): ${p.tagline}. ${p.description.split(". ")[0]}.`).join("\n")}

## Key pages

- [Products](${SITE}/products): all ${products.length} packaging categories, browsable by type or industry
- [Get a quote](${SITE}/get-a-quote): quote request form, answered within one business day
- [Samples](${SITE}/samples): what a sample includes and what it costs
- [Design services](${SITE}/design-services): dielines, brand application, 3D renders, prototyping
- [Our process](${SITE}/our-process): brief and quote, design and dieline, prototype and proof, print and deliver
- [Sustainability](${SITE}/sustainability): FSC-certified and recycled stock, soy and water-based inks
- [About](${SITE}/about): company background and manufacturing
- [Contact](${SITE}/contact): email, phone and WhatsApp

## Frequently asked

${siteConfig.faqs.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}

## Articles

${blogPosts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.excerpt}`).join("\n")}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
