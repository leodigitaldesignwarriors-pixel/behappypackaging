"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CaretDown } from "@phosphor-icons/react";
import Reveal from "@/components/animation/Reveal";
import Magnetic from "@/components/animation/Magnetic";
import PlaceholderMedia from "@/components/ui/PlaceholderMedia";
import { products, categoryGroups } from "@/data/products";
import { siteConfig } from "@/data/site";

type Tab = "type" | "industry";

function ProductsExplorerContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>(searchParams.get("industry") ? "industry" : "type");
  const [activeIndustry, setActiveIndustry] = useState(searchParams.get("industry") || "");
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "");

  // Footer/header filter links use hash anchors (#industry-…, #category-…)
  // instead of query parameters, so they don't create crawlable duplicate
  // URLs. Legacy ?industry=/?category= links still work via searchParams.
  useEffect(() => {
    const scrollToExplorer = () => {
      // Wait a frame so the filtered grid has rendered, then bring it into
      // view — otherwise hash links land on the hero/footer and look dead.
      requestAnimationFrame(() => {
        document
          .getElementById("products-explorer")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    };
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash.startsWith("industry-")) {
        setTab("industry");
        setActiveIndustry(hash.slice("industry-".length));
        scrollToExplorer();
      } else if (hash.startsWith("category-")) {
        const slug = hash.slice("category-".length);
        const group = categoryGroups.find(
          (g) => g.group.toLowerCase().replace(/\s+/g, "-") === slug,
        );
        if (group) {
          setTab("type");
          setActiveCategory(group.group);
          scrollToExplorer();
        }
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const filteredByCategory = useMemo(
    () => (activeCategory ? products.filter((p) => p.category === activeCategory) : products),
    [activeCategory]
  );

  const filteredByIndustry = useMemo(
    () => (activeIndustry ? products.filter((p) => p.industries.includes(activeIndustry)) : products),
    [activeIndustry]
  );

  return (
    <>
      <section
        id="products-explorer"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-10 flex gap-2">
          <button
            type="button"
            onClick={() => setTab("type")}
            className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
              tab === "type" ? "bg-black text-white" : "border-2 border-black/10 text-ink hover:border-black/40"
            }`}
          >
            By product type
          </button>
          <button
            type="button"
            onClick={() => setTab("industry")}
            className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
              tab === "industry" ? "bg-black text-white" : "border-2 border-black/10 text-ink hover:border-black/40"
            }`}
          >
            By industry
          </button>
        </div>

        {tab === "type" ? (
          <div>
            <div className="mb-8 flex flex-wrap gap-2">
              <FilterPill label="All" active={!activeCategory} onClick={() => setActiveCategory("")} />
              {categoryGroups.map((g) => (
                <FilterPill
                  key={g.group}
                  label={g.label}
                  active={activeCategory === g.group}
                  onClick={() => setActiveCategory(g.group)}
                />
              ))}
            </div>
            <Reveal stagger={0.05} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredByCategory.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </Reveal>
          </div>
        ) : (
          <div>
            <div className="mb-8 flex flex-wrap gap-2">
              <FilterPill label="All" active={!activeIndustry} onClick={() => setActiveIndustry("")} />
              {siteConfig.industries.map((ind) => (
                <FilterPill
                  key={ind.slug}
                  label={ind.name}
                  active={activeIndustry === ind.slug}
                  onClick={() => setActiveIndustry(ind.slug)}
                />
              ))}
            </div>
            <Reveal stagger={0.05} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredByIndustry.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </Reveal>
          </div>
        )}
      </section>
    </>
  );
}

function FilterPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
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
            label={`${product.heading} — ${product.tagline.toLowerCase()}`}
            aspect="aspect-[4/3]"
            rounded="rounded-xl"
            src={`/images/products/${product.imageSlug ?? product.slug}/thumbnail.png`}
          />
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 p-4">
        <div>
          <h3 className="font-heading text-base font-bold text-ink">{product.heading}</h3>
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

export default function ProductsExplorer() {
  return (
    <Suspense fallback={null}>
      <ProductsExplorerContent />
    </Suspense>
  );
}
