import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import Marquee from "@/components/animation/Marquee";
import { brands, type Brand } from "@/data/brands";

const BRAND_DIR = "images/brands";
const EXTENSIONS = ["svg", "png", "webp", "avif", "jpg", "jpeg"] as const;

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
      height={160}
      // Taller than the old 40px: most of these client logos are stacked marks
      // (icon over name over tagline), not horizontal wordmarks, and at 40px the
      // tagline line is unreadable. The explicit height plus object-contain
      // means the bitmap is never stretched, whatever the source aspect ratio.
      className="h-14 w-auto max-w-[200px] object-contain"
      // Logos are small and above the fold; let them load eagerly so the strip
      // never animates through empty gaps.
      loading="eager"
    />
  ) : (
    <span className="whitespace-nowrap font-heading text-sm font-bold uppercase tracking-[0.18em] text-stone">
      {brand.name}
    </span>
  );

  const className = "flex h-14 shrink-0 items-center justify-center px-2";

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
