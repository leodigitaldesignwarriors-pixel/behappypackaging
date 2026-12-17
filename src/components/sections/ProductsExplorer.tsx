"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CaretDown } from "@phosphor-icons/react";
import Reveal from "@/components/animation/Reveal";
import Magnetic from "@/components/animation/Magnetic";
import PlaceholderMedia from "@/components/ui/PlaceholderMedia";
import { products, categoryGroups } from "@/data/products";
import { siteConfig } from "@/data/site";

type Tab = "type" | "industry";

/**
 * Filtering UI over the full product list.
 *
 * It deliberately does NOT use `useSearchParams`: that hook forces the route out of
 * static prerendering, which is why this page used to ship an empty <Suspense
 * fallback={null}> to crawlers — no h1, no product links, no copy. The deep-link
 * params are read from `window.location` after hydration instead, so the server
 * HTML always contains every product and its link.
 */
export default function ProductsExplorer() {
  const [tab, setTab] = useState<Tab>("type");
  const [activeIndustry, setActiveIndustry] = useState("");
  const [activeCategory, setActiveCategory] = useState("");

  useEffect(() => {
    const applyFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const industry = params.get("industry") || "";
      const category = params.get("category") || "";
      setActiveIndustry(industry);
      setActiveCategory(category);
      setTab(industry ? "industry" : "type");
    };
    applyFromUrl();
    window.addEventListener("popstate", applyFromUrl);
    return () => window.removeEventListener("popstate", applyFromUrl);
  }, []);

  const filteredByCategory = useMemo(
    () => (activeCategory ? products.filter((p) => p.category === activeCategory) : products),
    [activeCategory]
  );

  const filteredByIndustry = useMemo(
    () => (activeIndustry ? products.filter((p) => p.industries.includes(activeIndustry)) : products),
    [activeIndustry]
  );

  const visible = tab === "type" ? filteredByCategory : filteredByIndustry;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="sr-only">All packaging categories</h2>

      <div className="mb-10 flex gap-2">
        <button
          type="button"
          onClick={() => setTab("type")}
          aria-pressed={tab === "type"}
          className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
            tab === "type" ? "bg-black text-white" : "border-2 border-black/10 text-ink hover:border-black/40"
          }`}
        >
          By product type
        </button>
        <button
          type="button"
          onClick={() => setTab("industry")}
          aria-pressed={tab === "industry"}
          className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
            tab === "industry" ? "bg-black text-white" : "border-2 border-black/10 text-ink hover:border-black/40"
          }`}
        >
          By industry
        </button>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {tab === "type" ? (
          <>
            <FilterPill label="All" active={!activeCategory} onClick={() => setActiveCategory("")} />
            {categoryGroups.map((g) => (
              <FilterPill
                key={g.group}
                label={g.label}
                active={activeCategory === g.group}
                onClick={() => setActiveCategory(g.group)}
              />
            ))}
          </>
        ) : (
          <>
            <FilterPill label="All" active={!activeIndustry} onClick={() => setActiveIndustry("")} />
            {siteConfig.industries.map((ind) => (
              <FilterPill
                key={ind.slug}
                label={ind.name}
                active={activeIndustry === ind.slug}
                onClick={() => setActiveIndustry(ind.slug)}
              />
            ))}
          </>
        )}
      </div>

      <Reveal stagger={0.05} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </Reveal>
    </section>
  );
}

function FilterPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
        active ? "border-yellow bg-yellow text-black" : "border-black/10 text-stone hover:border-black/30"
      }`}
    >
      {label}
    </button>
  );
}

function ProductCard({ product }: { product: (typeof products)[number] }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      data-cursor="View"
      className="group relative block overflow-hidden rounded-2xl border border-black/5 bg-white p-1 shadow-sm transition-shadow hover:shadow-lg"
    >
      <div className="relative overflow-hidden rounded-xl">
        <span className="absolute left-3 top-3 z-10 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink">
          {product.category}
        </span>
        <div className="transition-transform duration-500 group-hover:scale-105">
          <PlaceholderMedia
            label={product.name}
            aspect="aspect-[4/3]"
            rounded="rounded-xl"
            src={`/images/products/${product.slug}/thumbnail.png`}
          />
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 p-4">
        <div>
          <h3 className="font-heading text-base font-bold text-ink">{product.name}</h3>
          <p className="text-sm text-stone">{product.tagline}</p>
        </div>
        <Magnetic>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-off-white text-ink transition-colors group-hover:bg-yellow">
            <CaretDown size={14} weight="bold" className="-rotate-90" />
          </span>
        </Magnetic>
      </div>
    </Link>
  );
}
