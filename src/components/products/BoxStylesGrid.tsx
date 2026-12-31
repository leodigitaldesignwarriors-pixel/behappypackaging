"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { boxStyles, boxStyleGroups, type BoxStyle, type BoxStyleGroup } from "@/data/boxStyles";

/** Filterable grid of box styles. Every card is in the server-rendered HTML; the filter only hides some. */
export default function BoxStylesGrid() {
  const [active, setActive] = useState<BoxStyleGroup | "">("");
  const shown = active ? boxStyles.filter((style) => style.group === active) : boxStyles;

  return (
    <section id="styles" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter box styles">
          <FilterPill label="All styles" active={!active} onClick={() => setActive("")} />
          {boxStyleGroups.map((group) => (
            <FilterPill
              key={group.id}
              label={group.label}
              active={active === group.id}
              onClick={() => setActive(group.id)}
            />
          ))}
        </div>
        <p className="shrink-0 text-sm text-stone" aria-live="polite">
          Showing {shown.length} of {boxStyles.length} styles
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {shown.map((style, index) => (
          <StyleCard key={style.slug} style={style} priority={index < 3} />
        ))}
      </ul>
    </section>
  );
}

function FilterPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
        active ? "border-yellow bg-yellow text-black" : "border-black/10 text-stone hover:border-black/30"
      }`}
    >
      {label}
    </button>
  );
}

function StyleCard({ style, priority }: { style: BoxStyle; priority: boolean }) {
  const quote = `/get-a-quote?product=${style.product}&style=${style.slug}`;
  return (
    <li
      id={style.slug}
      className="group flex scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm transition-shadow hover:shadow-lg"
    >
      <Link href={quote} data-cursor="Quote" tabIndex={-1} aria-hidden="true" className="block overflow-hidden p-2 sm:p-4">
        <Image
          src={`/images/box-styles/${style.slug}.webp`}
          alt=""
          width={800}
          height={640}
          priority={priority}
          sizes="(min-width: 1024px) 400px, 50vw"
          className="h-auto w-full transition-transform duration-500 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col border-t-4 border-yellow p-3 sm:p-5">
        <h3 className="font-heading text-sm font-bold leading-snug text-ink sm:text-lg">{style.name}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-stone sm:text-sm">{style.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4">
          <Link
            href={quote}
            aria-label={`Get a quote for ${style.name}`}
            className="rounded-full bg-yellow px-4 py-2 font-heading text-xs font-semibold text-black transition-colors hover:bg-yellow-dim sm:text-sm"
          >
            Get a quote
          </Link>
          {style.template && (
            // Static pages outside the app router, so a plain link.
            <a
              href={style.template}
              aria-label={`Free template for ${style.name}`}
              className="text-xs font-semibold text-ink underline decoration-yellow decoration-2 underline-offset-4 sm:text-sm"
            >
              Free template
            </a>
          )}
        </div>
      </div>
    </li>
  );
}
