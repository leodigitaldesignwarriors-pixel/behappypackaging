// JSON-LD builders. Every fact here is derived from `siteConfig`, `products` or
// `blogPosts` so the structured data can never drift from the visible copy.
import type { BlogPost } from "@/data/blog";
import type { Product } from "@/data/products";
import { siteConfig } from "@/data/site";

export const SITE_URL = `https://${siteConfig.canonicalHost}`;
export const ORG_ID = `${SITE_URL}/#organization`;

const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

/** "+1 (672) 273-0521" → "+16722730521" (E.164, as schema.org expects). */
const e164 = (phone: string) => `+${phone.replace(/\D/g, "")}`;

const COUNTRY_CODES: Record<string, string> = { USA: "US", UK: "GB", Canada: "CA" };

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.name,
    legalName: siteConfig.name,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: absolute("/images/logo.png") },
    image: absolute("/og-image.png"),
    slogan: siteConfig.tagline,
    description:
      `Custom packaging manufacturer and design studio with its own printing facility in ` +
      `${siteConfig.facility.city}, ${siteConfig.facility.country}. Folding cartons, corrugated, rigid ` +
      `boxes, displays, labels, bags and eco-friendly packaging from a ${siteConfig.moq}-unit minimum, ` +
      `delivered in ${siteConfig.turnaround.min}–${siteConfig.turnaround.max} days door-to-door.`,
    foundingDate: String(siteConfig.foundedYear),
    email: siteConfig.contact.email,
    telephone: e164(siteConfig.contact.phone),
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.facility.city,
      addressRegion: siteConfig.facility.region,
      addressCountry: siteConfig.facility.countryCode,
    },
    areaServed: siteConfig.shipsTo.map((country) => ({
      "@type": "Country",
      name: country,
    })),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: siteConfig.contact.email,
        telephone: e164(siteConfig.contact.phone),
        areaServed: siteConfig.shipsTo.map((c) => COUNTRY_CODES[c] ?? c),
        availableLanguage: ["English"],
      },
    ],
    knowsLanguage: "en",
  };
}

export function webSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: siteConfig.name,
    url: SITE_URL,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

export function faqPageSchema(items: readonly { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  };
}

export function productSchema(product: Product) {
  const sample =
    product.sampleTier === "printed-small" ? siteConfig.samples.printedSmall : siteConfig.samples.paperLarge;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    url: absolute(`/products/${product.slug}`),
    category: product.category,
    image: Array.from({ length: product.galleryCount }, (_, i) =>
      absolute(`/images/products/${product.slug}/gallery-${i + 1}.png`),
    ),
    brand: { "@type": "Brand", name: siteConfig.name },
    manufacturer: { "@id": ORG_ID },
    material: product.materials,
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Minimum order quantity",
        value: `${siteConfig.moq} units per design`,
      },
      {
        "@type": "PropertyValue",
        name: "Production and delivery time",
        value: `${siteConfig.turnaround.min}–${siteConfig.turnaround.max} days door-to-door from artwork approval`,
      },
      {
        "@type": "PropertyValue",
        name: "Sample",
        value: `${sample.label} — $${sample.price}`,
      },
    ],
  };
}

export function itemListSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absolute(item.path),
    })),
  };
}

/** Strips [label](/href) inline link syntax down to its label. */
const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

export function articleSchema(post: BlogPost) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: plain(post.excerpt),
    image: [absolute(`/images/blog/${post.slug}.jpg`)],
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Person", name: post.author, worksFor: { "@id": ORG_ID } },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: { "@type": "WebPage", "@id": absolute(`/blog/${post.slug}`) },
    articleSection: post.category,
    inLanguage: "en",
  };
}
