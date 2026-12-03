export interface Brand {
  /** Display name, used for the alt text and as the wordmark fallback. */
  name: string;
  /**
   * Also the logo file's basename. Drop a file at
   * `public/images/brands/<slug>.(svg|png|webp|jpg)` and the strip picks it up
   * on the next build — no code change needed. Until then the name renders as
   * a wordmark.
   */
  slug: string;
  /** Optional link out to the brand. Omit when the site isn't confirmed. */
  url?: string;
}

export const brands: Brand[] = [
  { name: "St. Simons Sweets", slug: "st-simons-sweets", url: "https://www.stsimonssweets.com/" },
  { name: "Zingerman's Candy", slug: "zingermans-candy", url: "https://www.zingermanscandy.com/" },
  { name: "Strato", slug: "strato", url: "https://strato-cafe.com/" },
  { name: "Alessia Patisserie & Cafe", slug: "alessia-patisserie", url: "https://alessiapatisserie.com/" },
  { name: "Uncle Butch's Fudge", slug: "uncle-butchs-fudge", url: "https://unclebutchsfudge.com/" },
  { name: "Wild Acorn Artisan Soaps", slug: "wild-acorn-soaps", url: "https://www.wildacornsoaps.com/" },
  // Site not confirmed yet, so no link until it is.
  { name: "Caked Up", slug: "caked-up" },
];
