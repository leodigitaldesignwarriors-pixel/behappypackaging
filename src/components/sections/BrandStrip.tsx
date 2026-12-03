import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import Marquee from "@/components/animation/Marquee";
import { brands, type Brand } from "@/data/brands";

const BRAND_DIR = "images/brands";
const EXTENSIONS = ["svg", "png", "webp", "jpg", "jpeg"] as const;

/**
 * Looks for `public/images/brands/<slug>.<ext>` at build time. Dropping a logo
 * file into that folder is all it takes to replace the wordmark — no code edit.
 * Returns null when no file is there, and the brand renders as text instead.
 */
function findLogo(slug: string): string | null {
  for (const ext of EXTENSIONS) {
    const relative = `${BRAND_DIR}/${slug}.${ext}`;
    if (fs.existsSync(path.join(process.cwd(), "public", relative))) {
      return `/${relative}`;
    }
  }
  return null;
}

function BrandMark({ brand }: { brand: Brand }) {
  const logo = findLogo(brand.slug);

  const content = logo ? (
    <Image
      src={logo}
      alt={brand.name}
      width={240}
      height={80}
      className="h-10 w-auto object-contain"
      // Logos are small and above the fold; let them load eagerly so the strip
      // never animates through empty gaps.
      loading="eager"
    />
  ) : (
    <span className="whitespace-nowrap font-heading text-sm font-bold uppercase tracking-[0.18em] text-stone">
      {brand.name}
    </span>
  );

  const className = "flex h-10 shrink-0 items-center justify-center px-2";

  if (!brand.url) {
    return <div className={className}>{content}</div>;
  }

  return (
    <a
      href={brand.url}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="Visit"
      className={`${className} transition-opacity hover:opacity-100`}
    >
      {content}
    </a>
  );
}

export default function BrandStrip() {
  return (
    <Marquee variant="plain" className="opacity-70">
      {brands.map((brand) => (
        <BrandMark key={brand.slug} brand={brand} />
      ))}
    </Marquee>
  );
}
