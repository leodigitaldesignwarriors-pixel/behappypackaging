export type CategoryGroup = "Core" | "Others" | "Custom Bags" | "Sustainability";
export type SampleTier = "printed-small" | "paper-large";

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface Product {
  slug: string;
  name: string;
  /** Buyer-intent H1 for the product page, e.g. "Custom Rigid Boxes". */
  heading: string;
  /** SEO title (brand suffix is appended by the root layout template). */
  seoTitle: string;
  /** Hand-written meta description (~150 chars, complete sentences). */
  metaDescription: string;
  tagline: string;
  category: CategoryGroup;
  industries: string[];
  description: string;
  useCases: string[];
  materials: string[];
  faqs: ProductFaq[];
  sampleTier: SampleTier;
  galleryCount: number;
  /** Reuse another product's image folder when dedicated photos don't exist yet. */
  imageSlug?: string;
  /** Keyword-rich base alt text for gallery images (photo number is appended). */
  galleryAlt?: string;
}

export const products: Product[] = [
  {
    slug: "folding-carton",
    name: "Folding Carton",
    heading: "Custom Folding Cartons",
    seoTitle: "Sustainable Folding Cartons | Custom Printed, 300-Unit Minimums",
    metaDescription:
      "Sustainable folding cartons custom printed with your branding for cosmetics, food and retail brands. Custom sizes from a 300-unit minimum, samples from $150.",
    tagline: "Sustainable, versatile retail packaging",
    category: "Core",
    industries: ["cosmetic-beauty", "food-beverage", "retail-ecommerce", "gift"],
    description:
      "Sustainable folding cartons are the workhorse of custom packaging — lightweight, fully printable, and easy to fold flat for cheap storage and shipping before assembly. We build yours from FSC-certified paperboard, printed edge-to-edge in full color with your branding, then add finishes like matte or gloss lamination, spot UV, foil stamping, or embossing to make it stand out on a shelf. Because tooling is fast and dielines are reusable, folding cartons pair naturally with our 300-unit minimum, making them the easiest way to launch a new SKU or test a limited edition without a large upfront run. From cosmetics and supplements to snack boxes and subscription mailers, this is the category most brands start with. Every carton is engineered to protect its contents in transit while still opening with a satisfying, on-brand unboxing moment your customers will want to share. As a sustainable packaging choice, paperboard folding cartons ship and store flat before assembly, so they take up far less space in transit and in your stockroom than pre-formed boxes, and right-sizing each carton to the product inside cuts wasted material on every order.",
    useCases: ["Cosmetics & skincare", "Subscription boxes", "Food & snack packaging", "Retail SKU launches"],
    materials: ["FSC-certified paperboard (SBS/C1S)", "Kraft board", "Matte or gloss lamination", "Spot UV & foil stamping"],
    faqs: [
      { question: "What thickness of board do you use?", answer: "Standard is 16pt–24pt SBS paperboard, chosen based on your product weight and desired rigidity." },
      { question: "Can I add a window to my carton?", answer: "Yes — die-cut PVC or PET windows are available so customers can see the product before purchase." },
      { question: "What makes folding cartons a sustainable packaging choice?", answer: "Paperboard folding cartons ship and store flat, so they use far less space in transit and storage than pre-formed boxes, and each carton is right-sized to your product to cut wasted material. If recyclability is a priority for your brand, tell us on your quote and we will flag the board and finish options that suit." },
      { question: "What is the minimum order for custom folding cartons?", answer: "Our minimum is 300 units per design, so you can launch a new SKU or test a limited edition without a large upfront run." },
      { question: "Can I get a sample folding carton first?", answer: "Yes — samples are available from $150 depending on product size, printed or unprinted, so you can check size, print and board feel before committing to a full run." },
    ],
    sampleTier: "printed-small",
    galleryCount: 4,
    galleryAlt: "Sustainable folding cartons — custom printed folding carton packaging",
  },
  {
    slug: "corrugated",
    name: "Corrugated",
    heading: "Custom Corrugated Boxes",
    seoTitle: "Custom Corrugated Boxes | 300-Unit Minimums",
    metaDescription:
      "Custom corrugated shipping and mailer boxes engineered for strength and sized to your product. Recyclable, branded, 300-unit minimums. Get a free quote.",
    tagline: "Sturdy and durable packaging",
    category: "Core",
    industries: ["retail-ecommerce", "food-beverage", "eco-sustainable"],
    description:
      "When your product needs to survive a warehouse, a delivery van, and a doorstep drop, corrugated is the answer. Built from fluted board in single, double, or triple-wall constructions, our corrugated packaging is engineered for strength-to-weight efficiency, meaning maximum protection without paying to ship excess material. We print directly on the board or apply a litho-laminated printed sheet for retail-ready graphics, so shipping mailers and outer cases can double as branded touchpoints instead of plain brown boxes. Corrugated is also one of the most sustainable materials we offer — highly recyclable and typically made with a strong percentage of recycled content. Whether you need e-commerce shipping boxes, subscription outers, or bulk case packs for retail distribution, we size each dieline to your product to minimize void fill and dimensional-weight shipping costs, keeping your unit economics healthy as you scale.",
    useCases: ["E-commerce shipping boxes", "Subscription outer boxes", "Bulk case packs", "Food delivery packaging"],
    materials: ["Single, double & triple-wall fluted board", "Recycled kraft liner", "Litho-laminated printed sheets"],
    faqs: [
      { question: "Is corrugated board recyclable?", answer: "Yes — corrugated is curbside recyclable and commonly made with recycled fiber content." },
      { question: "Can you match my box size to my product?", answer: "We custom-size every dieline to your exact product dimensions to reduce void fill and shipping cost." },
    ],
    sampleTier: "paper-large",
    galleryCount: 4,
  },
  {
    slug: "mailer-boxes",
    name: "Mailer Boxes",
    heading: "Custom Mailer Boxes with Your Logo",
    seoTitle: "Custom Printed Mailer Boxes Wholesale | 300-Unit Minimums",
    metaDescription:
      "Custom printed mailer boxes with your logo for e-commerce and subscription brands. Wholesale pricing from a 300-unit minimum, samples from $150 — get a quote.",
    tagline: "Branded e-commerce shipping boxes",
    category: "Core",
    industries: ["retail-ecommerce", "cosmetic-beauty", "gift", "eco-sustainable"],
    description:
      "Custom printed mailer boxes are the boxes your customer actually opens — the roll-end tuck-top (RETT) corrugated box that ships your product and carries your branding at the same time. Unlike a plain shipping carton, a mailer box is printed inside and out with your logo and artwork, sized to your product so there's no wasted space or excess void fill, and finished to make the unboxing feel like part of the purchase. That's why mailer boxes are the default for e-commerce, subscription, beauty, and apparel brands that ship direct to customers. Ours are built from fluted corrugated board for strength in transit, with custom inserts available to hold products in place and present them properly when the lid opens. Not sure whether you need a mailer box, a plain corrugated shipper, or a flexible mailer bag? Rigid or fragile products belong in a mailer box; soft goods like apparel can ship in mailer bags; bulk and warehouse case packs are corrugated territory. Ordering custom mailer boxes wholesale keeps the per-unit cost down as volume rises above the minimum, which is why growing e-commerce and subscription brands standardize on one printed mailer size per product line. With a 300-unit minimum, design support, and 12–15 day door-to-door delivery across the USA, UK, Canada, and Europe, you can launch branded unboxing without committing to a warehouse-sized print run.",
    useCases: ["E-commerce & Shopify orders", "Subscription boxes", "Beauty & cosmetics shipments", "Apparel & gift shipments"],
    materials: ["Fluted corrugated board", "Inside & outside full-color printing", "Recycled kraft liner options", "Custom inserts & dividers"],
    faqs: [
      { question: "What is a mailer box, and how is it different from a shipping box?", answer: "A mailer box is a self-locking corrugated box (usually roll-end tuck-top) designed to ship your product and present it branded — printed inside and out and sized to fit. A plain shipping box is unbranded protection for bulk or warehouse movement." },
      { question: "What is the minimum order for custom mailer boxes?", answer: "Our minimum is 300 units per design, so smaller e-commerce and subscription brands can launch branded packaging without a large upfront run." },
      { question: "Can you print inside the box as well as outside?", answer: "Yes — inside printing is one of the most popular mailer box options, turning the moment the lid opens into a branded unboxing experience." },
      { question: "Can mailer boxes be made to my exact size?", answer: "Yes, every mailer box dieline is sized to your product dimensions to reduce void fill, dimensional-weight shipping costs, and movement in transit. Custom inserts can be added to hold products in place." },
      { question: "How much do custom mailer boxes cost?", answer: "Pricing depends on size, board grade, print coverage (outside only vs inside and out), quantity, and inserts. Send your dimensions and quantity for a wholesale quote — unit cost drops as volume rises above the 300-unit minimum." },
      { question: "How long does production and delivery take, and can I get a sample first?", answer: "Door-to-door delivery is typically 12–15 days after artwork approval. Samples are available from $150 depending on product size, printed or unprinted, so you can check size, print, and board strength before committing to a full run." },
      { question: "Do you offer wholesale pricing on custom printed mailer boxes?", answer: "Yes — mailer boxes are priced wholesale from our 300-unit minimum per design, and the per-unit cost drops as your quantity rises. Send your box dimensions, quantity and print coverage for an exact quote." },
    ],
    sampleTier: "paper-large",
    galleryCount: 4,
    imageSlug: "corrugated",
    galleryAlt: "Custom printed mailer boxes with logo for e-commerce shipping",
  },
  {
    slug: "rigid",
    name: "Rigid",
    heading: "Custom Rigid Boxes",
    seoTitle: "Custom Rigid Boxes | 300-Unit Minimums",
    metaDescription:
      "Premium custom rigid boxes with magnetic, drawer and two-piece closures for cosmetics, jewelry and gifting. Low 300-unit minimums — request a free quote.",
    tagline: "Premium and luxurious packaging",
    category: "Core",
    industries: ["cosmetic-beauty", "gift", "retail-ecommerce"],
    description:
      "Rigid boxes are the category for brands where unboxing is part of the product. Built around a dense, non-folding chipboard core wrapped in your choice of printed paper, textured stock, or specialty material, rigid packaging has a heft and stiffness that folding cartons simply can't match. We produce them in setup styles including two-piece lid-and-base, magnetic closure, drawer/slide, and book-fold, finished with foil stamping, embossing, soft-touch lamination, or ribbon and magnet hardware. Because the construction is more involved than a folding carton, rigid boxes carry a longer lead time and higher unit cost — but for premium cosmetics, jewelry, electronics, and gifting, that investment shows up directly in perceived value and customer retention. This is the packaging category built for brands charging a premium and needing the box to justify it the moment it's opened.",
    useCases: ["Premium cosmetics & fragrance", "Jewelry & watches", "Corporate & VIP gifting", "Electronics unboxing"],
    materials: ["Rigid chipboard core (1.5–3mm)", "Printed wrap paper", "Textured & specialty stocks", "Magnetic & ribbon closures"],
    faqs: [
      { question: "What closure styles are available?", answer: "Two-piece lid-and-base, magnetic flip-top, drawer/slide, and book-fold are all standard options." },
      { question: "How long does rigid box production take?", answer: "Rigid boxes are more labor-intensive than folding cartons, so build extra time into your 12–15 day estimate — your quote will confirm exact timing." },
    ],
    sampleTier: "printed-small",
    galleryCount: 4,
  },
  {
    slug: "display",
    name: "Display",
    heading: "Custom Retail Display Boxes & Stands",
    seoTitle: "Custom Retail Display Boxes",
    metaDescription:
      "Custom floor and counter retail display boxes (FSDU and PDQ) printed full-bleed and built for restocking. 300-unit minimums — get a free quote today.",
    tagline: "Impactful floor and counter displays",
    category: "Core",
    industries: ["retail-ecommerce", "food-beverage"],
    description:
      "Retail displays exist to do one job: stop a shopper and sell product without a salesperson in the aisle. We build both floor-standing displays (FSDUs) for high-traffic zones and compact counter displays (PDQs) for checkout impulse buys, engineered from corrugated board for stability under repeated restocking. Every display is designed around your actual product dimensions and expected fill quantity, with structural reinforcement where load-bearing shelves need it most. Graphics are printed full-bleed and can include die-cut header cards, product windows, and shelf-edge signage so the display reads as a cohesive piece of brand marketing, not just a shipping container that got repurposed. Because displays are large-format, we send a paper and material swatch sample rather than a full printed prototype — but structural mockups and 3D renders are available through our design service so you can approve the build before it hits the floor.",
    useCases: ["Floor-standing displays (FSDU)", "Counter/checkout displays (PDQ)", "Seasonal & promotional campaigns", "New product launches"],
    materials: ["Structural corrugated board", "Die-cut header cards", "Product-view windows"],
    faqs: [
      { question: "Can a display hold heavy products?", answer: "Yes — we reinforce shelf structures and base panels based on your product weight and fill quantity." },
      { question: "Do you provide 3D renders before production?", answer: "Yes, through our design services offering we can produce 3D mockups so you can approve the structure and graphics upfront." },
    ],
    sampleTier: "paper-large",
    galleryCount: 4,
  },
  {
    slug: "labels-stickers",
    name: "Labels & Stickers",
    heading: "Custom Labels & Stickers",
    seoTitle: "Custom Labels & Stickers",
    metaDescription:
      "Custom die-cut labels and stickers on paper, BOPP film and waterproof vinyl, with foil and spot gloss finishes. Low 300-unit minimums — get a quote.",
    tagline: "All-purpose custom stickers",
    category: "Others",
    industries: ["cosmetic-beauty", "food-beverage", "cbd-cannabis", "retail-ecommerce"],
    description:
      "Labels and stickers are the fastest, most flexible way to brand a product — whether that's the primary label on a bottle or jar, a tamper-evident seal, or a promotional sticker for packaging inserts and mailers. We print on a wide range of stocks including gloss and matte paper, clear and white BOPP film, and waterproof vinyl, with adhesive options suited to refrigeration, moisture, or long-term outdoor exposure. Die-cutting can follow any custom shape, from simple circles to fully contoured product silhouettes, and finishes like foil, spot gloss, and embossing add a premium edge at a fraction of the cost of a fully custom carton. Because labels are small-format and quick to produce, they're often the first thing a new brand orders and a reliable way to test messaging or seasonal designs without touching your primary packaging structure.",
    useCases: ["Bottle & jar labels", "Tamper-evident seals", "Promotional & packaging inserts", "Product branding stickers"],
    materials: ["Gloss & matte paper stock", "Clear & white BOPP film", "Waterproof vinyl", "Removable & permanent adhesives"],
    faqs: [
      { question: "Can labels be custom die-cut to any shape?", answer: "Yes, we die-cut to any contour or silhouette you provide, not just standard circles and rectangles." },
      { question: "Are waterproof labels available?", answer: "Yes — BOPP film and vinyl stocks are both fully waterproof, ideal for coolers, bathrooms, and outdoor use." },
    ],
    sampleTier: "printed-small",
    galleryCount: 3,
  },
  {
    slug: "box-inserts",
    name: "Box Inserts",
    heading: "Custom Box Inserts",
    seoTitle: "Custom Box Inserts & Trays",
    metaDescription:
      "Custom die-cut cardboard, chipboard and foam box inserts engineered to fit your box exactly and protect fragile products. 300-unit minimums — get a quote.",
    tagline: "Add protection to your packaging",
    category: "Others",
    industries: ["cosmetic-beauty", "gift", "retail-ecommerce"],
    description:
      "A great box deserves an interior that matches it. Custom inserts hold your product securely in transit, prevent shifting and damage, and — done well — turn the moment a customer lifts the lid into a genuine unboxing highlight. We produce die-cut cardboard and chipboard inserts, foam inserts for fragile or multi-piece products, and printed paperboard trays that double as a branded surface in their own right. Inserts are engineered against your existing box dieline or as part of a new packaging build, so fit is exact rather than approximate — no rattling, no loose product, no returns from in-transit damage. This category pairs naturally with rigid and folding-carton orders for cosmetics, electronics, and multi-item gift sets, but works as a standalone add-on to packaging you're already ordering from us or elsewhere.",
    useCases: ["Multi-item gift sets", "Fragile product protection", "Cosmetics & electronics kits", "Branded unboxing trays"],
    materials: ["Die-cut chipboard", "Foam inserts", "Printed paperboard trays"],
    faqs: [
      { question: "Can inserts be made to fit a box I already have?", answer: "Yes — send us your existing dieline or a sample box and we'll engineer the insert to fit exactly." },
      { question: "Do inserts work for fragile products?", answer: "Foam and structured chipboard inserts are both available for products that need cushioning, not just positioning." },
    ],
    sampleTier: "paper-large",
    galleryCount: 4,
  },
  {
    slug: "paper-shopping-bags",
    name: "Paper Shopping Bags",
    heading: "Custom Paper Shopping Bags",
    seoTitle: "Custom Paper Shopping Bags",
    metaDescription:
      "Custom printed paper shopping bags in kraft or white stock with twisted, flat or ribbon handles. Recyclable, premium finishes, 300-unit minimums.",
    tagline: "Stylish eco-friendly paper bags",
    category: "Custom Bags",
    industries: ["retail-ecommerce", "gift", "eco-sustainable"],
    description:
      "A branded shopping bag is a walking billboard — it leaves your store or pop-up and keeps advertising long after checkout. We produce custom paper shopping bags in kraft or white paper stock, with twisted paper, flat paper, or ribbon handles rated to your expected product weight. Full-color printing covers the entire bag surface, and finishes like matte lamination, spot UV, and foil stamping give retail and gifting bags the tactile quality customers associate with premium brands. Because paper is widely recyclable and increasingly required or preferred over plastic in many markets, this is also one of our most requested categories from brands prioritizing sustainability without sacrificing shelf presence. Sizes range from small boutique bags to large format retail carriers, all built to your dieline with reinforced bottoms so they hold up under real-world use.",
    useCases: ["Retail & boutique checkout bags", "Gift & event bags", "Pop-up & trade show branding", "E-commerce unboxing add-ons"],
    materials: ["Kraft paper stock", "White paper stock", "Twisted paper & ribbon handles", "Matte lamination & spot UV"],
    faqs: [
      { question: "What handle types are available?", answer: "Twisted paper cord, flat paper handles, and ribbon handles are all available, rated to your expected bag weight." },
      { question: "Are these bags recyclable?", answer: "Yes — paper shopping bags are widely curbside recyclable, especially without laminated plastic handles." },
    ],
    sampleTier: "printed-small",
    galleryCount: 4,
  },
  {
    slug: "mailer-bags",
    name: "Mailer Bags",
    heading: "Custom Printed Mailer Bags",
    seoTitle: "Custom Printed Mailer Bags | 300-Unit Minimums",
    metaDescription:
      "Custom printed mailer bags for apparel and e-commerce shipping — lightweight, tear-resistant and fully branded with your logo. 300-unit minimums, samples from $150.",
    tagline: "Flexible shipping mailer bags",
    category: "Custom Bags",
    industries: ["retail-ecommerce", "eco-sustainable"],
    description:
      "For e-commerce brands shipping soft goods — apparel, accessories, linens — a rigid box is often overkill, and custom printed mailer bags are the lighter, cheaper-to-ship alternative. Custom poly and paper mailer bags are lightweight, tear- and water-resistant, and dramatically cheaper to ship than boxed equivalents, while still giving you a full-bleed printed surface to put your branding front and center the moment a package lands on a doorstep. We offer both recyclable poly mailers and curbside-recyclable paper mailers, with self-seal adhesive strips and optional tear-notch or double-seal returns strips built in. Because mailer bags fold flat, storage and outbound shipping costs stay low even at volume, and our 300-unit minimum makes it easy to test a new print design or seasonal campaign before committing to a large print run. This is the category most direct-to-consumer apparel and accessories brands settle into once they're shipping regularly.",
    useCases: ["Apparel & soft goods shipping", "D2C e-commerce fulfillment", "Subscription shipments", "Return-ready shipments"],
    materials: ["Recyclable poly film", "Curbside-recyclable paper", "Self-seal adhesive strips"],
    faqs: [
      { question: "Are poly mailers actually recyclable?", answer: "Our poly mailers use recyclable film — check local drop-off recycling for flexible plastics, as most curbside programs don't accept them directly." },
      { question: "Can mailers include a return strip?", answer: "Yes, double-seal mailers with a built-in return adhesive strip are available on request." },
    ],
    sampleTier: "printed-small",
    galleryCount: 4,
    galleryAlt: "Custom printed mailer bags with logo for e-commerce shipping",
  },
  {
    slug: "pouches",
    name: "Pouches",
    heading: "Custom Stand-Up Pouches",
    seoTitle: "Custom Stand-Up Pouches",
    metaDescription:
      "Custom stand-up and flat-bottom pouches for coffee, snacks and supplements, with zippers, valves and barrier films. Low 300-unit minimums — get a quote.",
    tagline: "Flexible food pouches",
    category: "Custom Bags",
    industries: ["food-beverage", "cbd-cannabis", "eco-sustainable"],
    description:
      "Stand-up and flat-bottom pouches have become the default packaging for coffee, snacks, pet food, and countless other consumable products, and for good reason — they're lightweight, shelf-stable, resealable, and give you a large, flexible surface for eye-catching graphics. We produce pouches in barrier films built for freshness, oxygen, and moisture protection, with options including matte, gloss, and kraft-paper-look finishes, clear windows, degassing valves for coffee, and zippers or tin-ties for resealability. Digital and rotogravure printing options mean both small test batches and large production runs are cost-effective, and because pouches use significantly less material than rigid packaging for the same product volume, they're often the lower-impact choice per unit shipped. Regulatory-compliant options are available for CBD and cannabis products requiring child-resistant closures or specific labeling.",
    useCases: ["Coffee & tea packaging", "Snack & pet food pouches", "CBD & supplement packaging", "Powder & liquid sachets"],
    materials: ["Barrier film laminates", "Kraft-look film", "Degassing valves", "Zippers & tin-ties"],
    faqs: [
      { question: "Can pouches be resealable?", answer: "Yes — zippers and tin-ties are both available to keep contents fresh after opening." },
      { question: "Do you offer child-resistant closures for CBD products?", answer: "Yes, regulatory-compliant child-resistant closures and labeling options are available for CBD and cannabis pouches." },
    ],
    sampleTier: "printed-small",
    galleryCount: 4,
  },
  {
    slug: "eco-friendly-packaging",
    name: "Eco-Friendly Packaging",
    heading: "Eco-Friendly Custom Packaging",
    seoTitle: "Eco-Friendly Custom Packaging",
    metaDescription:
      "Eco-friendly custom packaging with FSC-certified and recycled stock, soy and water-based inks and right-sized dielines. 300-unit minimums — get a quote.",
    tagline: "Sustainable alternatives to packaging",
    category: "Sustainability",
    industries: ["eco-sustainable", "food-beverage", "cosmetic-beauty", "retail-ecommerce"],
    description:
      "Eco-friendly packaging isn't a single product — it's a set of material and process choices layered onto any category we produce, from folding cartons to mailer bags. We build with FSC-certified and recycled-content papers, soy- and water-based inks in place of solvent-based alternatives, and right-sized dielines that cut material waste and reduce dimensional-weight shipping costs. Where plastic is unavoidable, we prioritize recyclable mono-material films over mixed laminates that can't be recycled at all. For brands making sustainability a core part of their story, we can also advise on FSC chain-of-custody certification, compostable options for specific product categories, and packaging weight reduction strategies that lower both environmental impact and shipping spend at the same time. Ask about eco-friendly options on any quote — manufacturing or design — and we'll flag the right materials for your product and budget.",
    useCases: ["Sustainability-led brand launches", "FSC-certified retail packaging", "Recycled & compostable options", "Right-sized shipping to cut waste"],
    materials: ["FSC-certified & recycled paperboard", "Soy & water-based inks", "Recyclable mono-material films", "Right-sized dielines"],
    faqs: [
      { question: "Is all your packaging recyclable?", answer: "Most of our paper and corrugated packaging is curbside recyclable; for film-based products we prioritize recyclable mono-materials where possible." },
      { question: "Can you provide FSC-certified materials?", answer: "Yes — FSC-certified and recycled-content stocks are available across our folding carton, corrugated, and paper bag categories." },
    ],
    sampleTier: "paper-large",
    galleryCount: 3,
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: CategoryGroup): Product[] {
  return products.filter((p) => p.category === category);
}

export function getProductsByIndustry(industrySlug: string): Product[] {
  return products.filter((p) => p.industries.includes(industrySlug));
}

export const categoryGroups: { group: CategoryGroup; label: string }[] = [
  { group: "Core", label: "Core" },
  { group: "Others", label: "Others" },
  { group: "Custom Bags", label: "Custom Bags" },
  { group: "Sustainability", label: "Sustainability" },
];
