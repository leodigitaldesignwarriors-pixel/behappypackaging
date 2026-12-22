import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/animation/Reveal";
import BlogBody from "@/components/ui/BlogBody";
import PlaceholderMedia from "@/components/ui/PlaceholderMedia";
import { blogPosts, blogInternalLinks, getBlogPostBySlug, getRelatedPosts } from "@/data/blog";
import { cacheBustedSrc } from "@/lib/cacheBust";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata, breadcrumbSchema, baseUrl } from "@/lib/seo";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.seoTitle,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
  });
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const related = getRelatedPosts(post.slug);
  const internalLinks = blogInternalLinks[post.slug] ?? [];

  const faqBlock = post.body.find(
    (item): item is Extract<typeof item, { type: "faq" }> =>
      typeof item !== "string" && item.type === "faq",
  );
  const faqSchema = faqBlock && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqBlock.items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") },
    })),
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: { "@type": "Organization", name: post.author },
    publisher: { "@id": `${baseUrl}/#organization` },
    mainEntityOfPage: `${baseUrl}/blog/${post.slug}`,
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
          articleSchema,
        ]}
      />
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <Link
            href="/blog"
            data-cursor="Back"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-stone transition-colors hover:text-ink"
          >
            <ArrowLeft size={16} />
            Back to blog
          </Link>

          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-yellow-dim">
            <span>{post.category}</span>
            <span className="text-stone">&middot;</span>
            <span className="text-stone">{formatDate(post.date)}</span>
          </div>
          <h1 className="mt-3 font-heading text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
            {post.title}
          </h1>
          <p className="mt-3 text-sm text-stone">By {post.author}</p>
        </Reveal>

        <Reveal delay={0.05} className="my-10">
          <PlaceholderMedia
            label={post.title}
            aspect="aspect-[16/9]"
            rounded="rounded-2xl"
            src={cacheBustedSrc(post.cover ?? `/images/blog/${post.slug}.jpg`)}
            priority
          />
        </Reveal>

        {/* viewportAmount={0} is required here: the article body is many screens
            tall, and the default amount of 0.2 asks for 20% of the element to be
            on screen at once, which a long post can never satisfy — the reveal
            would never fire and the body would stay at opacity 0. */}
        <Reveal delay={0.1} viewportAmount={0}>
          <BlogBody body={post.body} />
        </Reveal>

        {internalLinks.length > 0 && (
          <nav aria-label="Related packaging and guides" className="mt-14 rounded-3xl border border-black/5 bg-off-white p-8">
            <h2 className="font-heading text-lg font-bold text-ink">Related packaging &amp; guides</h2>
            <ul className="mt-4 space-y-2 text-sm sm:text-base">
              {internalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="font-semibold text-ink underline decoration-yellow decoration-2 underline-offset-4 transition-colors hover:text-yellow-dim">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {faqSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
          />
        )}
      </article>

      {related.length > 0 && (
        <section className="bg-off-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mb-8">
              <h2 className="font-heading text-2xl font-bold text-ink">Related posts</h2>
            </Reveal>
            <Reveal stagger={0.08} className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              {related.map((relatedPost) => (
                <Link
                  key={relatedPost.slug}
                  href={`/blog/${relatedPost.slug}`}
                  data-cursor="Read"
                  className="group block"
                >
                  <PlaceholderMedia
                    label={relatedPost.title}
                    aspect="aspect-[4/3]"
                    rounded="rounded-2xl"
                    src={cacheBustedSrc(relatedPost.cover ?? `/images/blog/${relatedPost.slug}.jpg`)}
                  />
                  <h3 className="mt-4 font-heading text-lg font-bold text-ink transition-colors group-hover:text-yellow-dim">
                    {relatedPost.title}
                  </h3>
                  <p className="mt-2 text-sm text-stone">{relatedPost.excerpt}</p>
                </Link>
              ))}
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
