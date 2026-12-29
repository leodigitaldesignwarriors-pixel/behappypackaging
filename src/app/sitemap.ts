import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { blogPosts } from "@/data/blog";
import { siteConfig } from "@/data/site";

const baseUrl = `https://${siteConfig.canonicalHost}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/products",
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

  return [...staticRoutes, ...industryRoutes, ...productRoutes, ...blogRoutes];
}
