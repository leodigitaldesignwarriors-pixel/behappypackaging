import type { Metadata } from "next";
import { pageMetadata, breadcrumbSchema } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import Link from "next/link";
import PageHero from "@/components/ui/PageHero";
import PlaceholderMedia from "@/components/ui/PlaceholderMedia";
import { blogPosts } from "@/data/blog";
import { cacheBustedSrc, heroImageSrc } from "@/lib/cacheBust";

export const metadata: Metadata = pageMetadata({
  title: "Custom Packaging Blog & Guides",
  description:
    "Guides on custom box costs, minimums, materials and Dallas packaging for beauty, food, candle, jewelry and apparel brands — from the Be Happy Packaging team.",
  path: "/blog",
});

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function BlogIndexPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />
      <PageHero
        eyebrow="Blog"
        title="Packaging, explained."
        subtitle="Trends, sustainability breakdowns, and design tips — from the team designing and manufacturing your packaging."
        mediaLabel="A folding carton dieline and the box it becomes"
        heroImage={heroImageSrc("/images/hero/blog-hero.jpg")}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post, index) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} data-cursor="Read" className="group block">
              <PlaceholderMedia
                label={post.title}
                aspect="aspect-[4/3]"
                rounded="rounded-2xl"
                src={cacheBustedSrc(post.cover ?? `/images/blog/${post.slug}.jpg`)}
                priority={index < 3}
                loading={index < 3 ? "eager" : "lazy"}
                fetchPriority={index < 3 ? "high" : "auto"}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <div className="pt-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-yellow-dim">
                  <span>{post.category}</span>
                  <span className="text-stone">&middot;</span>
                  <span className="text-stone">{formatDate(post.date)}</span>
                </div>
                <h2 className="mt-2 font-heading text-lg font-bold text-ink transition-colors group-hover:text-yellow-dim">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
