import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { blogPosts } from "@/data/blog";
import { siteConfig } from "@/data/site";

const baseUrl = `https://${siteConfig.canonicalHost}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/products",
    "/box-styles",
    "/design-services",
    "/samples",
    "/sustainability",
    "/our-process",
    "/blog",
    "/about",
    "/get-a-quote",
    "/contact",
    "/privacy",
    "/terms",
    "/shipping-policy",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    // No lastModified: we don't track per-page content dates, and stamping
    // every URL with the deploy time teaches crawlers to ignore the field.
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const blogRoutes = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }));

  const industryRoutes = [
    "/industries/cosmetic-beauty-packaging",
    "/industries/food-beverage-packaging",
    "/industries/candle-packaging",
    "/industries/jewelry-packaging",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // Static pages in public/box-template-generator.
  const boxTemplateRoutes = [
    "",
    "/about",
    "/auto-lock-bottom-box-template",
    "/blind-box-template",
    "/box-sleeve-template",
    "/box-with-lid-template",
    "/coffin-box-template",
    "/collapsible-magnetic-box-template",
    "/counter-display-box-template",
    "/doll-box-template",
    "/double-wall-drawer-box-template",
    "/drawer-box-template",
    "/envelope-template",
    "/gable-box-template",
    "/half-slotted-box-template",
    "/hexagon-box-template",
    "/hexagon-box-with-lid-template",
    "/how-to-make-a-mailer-box",
    "/magnetic-gift-box-template",
    "/open-tray-template",
    "/paper-bag-template",
    "/pillow-box-template",
    "/pizza-slice-box-template",
    "/polygon-tray-template",
    "/pyramid-box-template",
    "/reverse-tuck-end-box-template",
    "/rigid-box-with-lid-template",
    "/rigid-drawer-box-template",
    "/shipping-box-template",
    "/shoulder-box-template",
    "/snap-lock-bottom-box-template",
    "/stand-up-pouch-template",
    "/straight-tuck-end-box-template",
    "/tapered-box-template",
    "/triangle-box-template",
    "/window-box-template",
  ].map((path) => ({
    url: `${baseUrl}/box-template-generator${path}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...industryRoutes, ...productRoutes, ...boxTemplateRoutes, ...blogRoutes];
}
