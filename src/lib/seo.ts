import type { Metadata } from "next";
import { siteConfig } from "@/data/site";

export const baseUrl = `https://${siteConfig.canonicalHost}`;

interface PageMetadataOptions {
  title: string;
  description: string;
  /** Canonical path, e.g. "/products/rigid". Use "/" for the homepage. */
  path: string;
  type?: "website" | "article";
  /** Page-specific social share image; defaults to the site-wide /og-image.png. */
  image?: { url: string; width: number; height: number; alt: string };
}

/**
 * Builds page metadata with a self-referencing canonical and page-specific
 * Open Graph / Twitter tags, so social shares don't fall back to the generic
 * site-wide pair from the root layout.
 */
export function pageMetadata({ title, description, path, type = "website", image }: PageMetadataOptions): Metadata {
  const canonical = path === "/" ? baseUrl : `${baseUrl}${path}`;
  const fullTitle = title.includes(siteConfig.name) ? title : `${title} | ${siteConfig.name}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: siteConfig.name,
      type,
      images: [image ?? { url: "/og-image.png", width: 1729, height: 910, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image?.url ?? "/og-image.png"],
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? baseUrl : `${baseUrl}${item.path}`,
    })),
  };
}

/** Organization/LocalBusiness identity, using the published Denver address. */
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${baseUrl}/#organization`,
  name: siteConfig.name,
  url: baseUrl,
  email: siteConfig.contact.email,
  telephone: siteConfig.contact.phone,
  foundingDate: String(siteConfig.foundedYear),
  address: {
    "@type": "PostalAddress",
    streetAddress: "1500 N Grant St Ste C",
    addressLocality: "Denver",
    addressRegion: "CO",
    postalCode: "80203",
    addressCountry: "US",
  },
  areaServed: ["US", "GB", "CA", { "@type": "Place", name: "Europe" }],
  sameAs: [siteConfig.social.instagram, siteConfig.social.linkedin],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "24:00",
    },
  ],
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${baseUrl}/#website`,
  name: siteConfig.name,
  url: baseUrl,
  publisher: { "@id": `${baseUrl}/#organization` },
};

export function serviceSchema({
  name,
  description,
  path,
}: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${baseUrl}${path}`,
    provider: { "@id": `${baseUrl}/#organization` },
    areaServed: ["US", "GB", "CA", { "@type": "Place", name: "Europe" }],
  };
}

export function faqSchema(items: readonly { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}
