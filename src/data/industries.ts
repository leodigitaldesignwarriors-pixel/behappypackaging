export interface IndustrySection {
  heading: string;
  body: string;
  links: { label: string; href: string }[];
}

export interface IndustryLanding {
  slug: string;
  path: string;
  name: string;
  h1: string;
  title: string;
  description: string;
  eyebrow: string;
  intro: string;
  heroImage: string;
  heroAlt: string;
  sections: IndustrySection[];
  faqs: { question: string; answer: string }[];
  guides: { label: string; href: string }[];
}

export const cosmeticBeauty: IndustryLanding = {
  slug: "cosmetic-beauty",
  path: "/industries/cosmetic-beauty-packaging",
  name: "Cosmetic & Beauty",
  h1: "Custom Cosmetic & Beauty Packaging",
  title: "Custom Cosmetic Packaging Boxes Wholesale",
  description:
    "Custom cosmetic packaging boxes wholesale: folding cartons for skincare and serums, rigid gift sets, labels and inserts that match. 300-unit minimums, samples from $150, 12–15 day delivery.",
  eyebrow: "Cosmetic & Beauty",
  intro:
    "Skincare, serum and beauty products live or die on the shelf and in the unboxing. We design and manufacture custom cosmetic packaging boxes wholesale — folding cartons for everyday lines, rigid sets for gifting and PR kits, and the labels and inserts that make the whole set match — from a 300-unit minimum, with design support included.",
  heroImage: "/images/products/rigid/thumbnail.png",
  heroAlt: "Custom rigid cosmetic and beauty packaging boxes",
  sections: [
    {
      heading: "Folding cartons for skincare, serums and lipstick",
      body: "Most beauty lines start with a folding carton sized exactly to the bottle, jar or tube inside — no rattling, no oversized box wasting shelf space. Cartons print with your branding on every panel, so ingredient lists, directions and barcodes sit where your retail partners expect them. Because every design starts from a custom dieline, a tall serum dropper, a squat cream jar and a slim lipstick case each get a box that actually fits.",
      links: [
        { label: "Custom folding cartons", href: "/products/folding-carton" },
        { label: "Skincare box packaging guide", href: "/blog/skincare-box-packaging-guide" },
      ],
    },
    {
      heading: "Rigid sets, gift boxes and PR kits",
      body: "When the product is a set — a cleanser, serum and moisturiser routine, a holiday gift box, or a PR kit going to creators — a rigid box carries the weight and the occasion. Rigid boxes hold their shape in transit and on camera, and with a fitted insert each piece sits in its own place instead of sliding around. It is the format beauty brands reach for when the box itself is part of the gift.",
      links: [
        { label: "Custom rigid boxes", href: "/products/rigid" },
        { label: "Rigid boxes for beauty brands", href: "/blog/rigid-boxes-dallas-beauty-brands" },
        { label: "Valentine's gift box packaging", href: "/blog/valentines-gift-box-packaging" },
      ],
    },
    {
      heading: "Labels and inserts that match the box",
      body: "A beautiful carton with a mismatched label looks unfinished. We produce labels and stickers alongside your boxes so colours and typography line up across the jar, the carton and the outer sleeve. Custom inserts keep glass bottles separated and protected, which matters for serums and oils that ship direct to customers.",
      links: [
        { label: "Custom labels & stickers", href: "/products/labels-stickers" },
        { label: "Custom box inserts", href: "/products/box-inserts" },
        { label: "Custom printed mailer boxes", href: "/products/mailer-boxes" },
      ],
    },
    {
      heading: "Low minimums, samples first, fast delivery",
      body: "Every design starts at a 300-unit minimum, so you can launch a new shade or a limited run without committing to thousands of boxes. Samples are available from $150 depending on product size, printed or unprinted, so you can check structure and colour before production. Once artwork is approved, orders arrive in 12–15 days door-to-door across the USA, UK, Canada and Europe. We are online-only — published address 1500 N Grant St Ste C, Denver, CO 80203, United States — and reachable at +1 (672) 273-0521.",
      links: [
        { label: "Request samples", href: "/samples" },
        { label: "Get a free quote", href: "/get-a-quote" },
      ],
    },
  ],
  faqs: [
    {
      question: "What is the minimum order for custom cosmetic boxes?",
      answer:
        "Our minimum is 300 units per design. That applies across folding cartons, rigid boxes, labels and inserts, so smaller beauty brands can launch or test a limited run without a huge commitment.",
    },
    {
      question: "Can I get a sample of my cosmetic packaging before ordering?",
      answer:
        "Yes. Samples start from $150 depending on product size, printed or unprinted, so you can check the structure, fit and colour before full production.",
    },
    {
      question: "Do you help with the design and dieline?",
      answer:
        "Yes, design support is available — structural and dieline design, brand application and print-ready artwork — whether you arrive with finished files or just a logo and an idea.",
    },
    {
      question: "How long does production and delivery take?",
      answer:
        "Most orders arrive 12–15 days door-to-door from final artwork approval. We ship to the USA, UK, Canada and Europe with tracking on every order.",
    },
    {
      question: "Which box style suits a skincare set?",
      answer:
        "Single products usually suit a folding carton sized to the bottle or jar. Multi-piece sets, gift boxes and PR kits usually suit a rigid box with a fitted insert so each piece stays in place. Our skincare box packaging guide walks through the options.",
    },
  ],
  guides: [
    { label: "Skincare Box Packaging Guide", href: "/blog/skincare-box-packaging-guide" },
    { label: "Rigid Boxes for Dallas Beauty Brands", href: "/blog/rigid-boxes-dallas-beauty-brands" },
    { label: "Valentine's Gift Box Packaging", href: "/blog/valentines-gift-box-packaging" },
  ],
};

export const foodBeverage: IndustryLanding = {
  slug: "food-beverage",
  path: "/industries/food-beverage-packaging",
  name: "Food & Beverage",
  h1: "Custom Food & Beverage Packaging",
  title: "Custom Food Packaging & Bakery Boxes Wholesale",
  description:
    "Custom food packaging boxes and bakery boxes wholesale: bakery cartons, coffee, tea and chocolate packaging, pouches and shelf-ready product boxes. 300-unit minimums, samples from $150.",
  eyebrow: "Food & Beverage",
  intro:
    "Bakery, coffee, tea, chocolate and pantry brands need packaging that protects the product, reads clearly on a shelf and survives the trip to the customer. We design and manufacture custom food packaging boxes and bakery boxes wholesale — cartons, pouches and rigid gift sets — from a 300-unit minimum, with design support included.",
  heroImage: "/images/products/folding-carton/thumbnail.png",
  heroAlt: "Custom food and bakery packaging boxes",
  sections: [
    {
      heading: "Bakery boxes sized to what you bake",
      body: "Cookies, pastries and cakes each need a different footprint and height. Custom bakery boxes are built to your product's exact dimensions, so a dozen cookies sit snug instead of sliding, and your branding prints on every panel customers see at the counter and in photos. Seasonal runs are easy at a 300-unit minimum — a holiday design does not need a warehouse commitment.",
      links: [
        { label: "Custom folding cartons", href: "/products/folding-carton" },
        { label: "Custom bakery boxes guide", href: "/blog/custom-bakery-boxes-dallas" },
      ],
    },
    {
      heading: "Coffee, tea and chocolate packaging",
      body: "Coffee, tea and chocolate brands mix formats: stand-up pouches for beans and loose leaf, cartons for bars and sachets, and rigid boxes for gift sets and subscriptions. We produce pouches and cartons under one roof so the pouch on the shelf and the box it ships in share the same colours and typography.",
      links: [
        { label: "Custom stand-up pouches", href: "/products/pouches" },
        { label: "Coffee, tea & chocolate packaging", href: "/blog/coffee-tea-chocolate-packaging-dallas" },
      ],
    },
    {
      heading: "Shelf-ready product boxes for retail",
      body: "Getting into retail means your box has to explain itself in seconds: what it is, how much is inside, and why it belongs in the basket. Shelf-ready cartons with clear front-panel hierarchy, ingredient and nutrition panels placed for retail partners, and inserts that stop jars and bottles knocking together in transit.",
      links: [
        { label: "Custom rigid boxes", href: "/products/rigid" },
        { label: "Food & bakery packaging guide", href: "/blog/food-and-bakery-packaging-dallas" },
        { label: "Product boxes for food brands", href: "/blog/custom-product-boxes-dallas-food-brands" },
      ],
    },
    {
      heading: "Low minimums, samples first, fast delivery",
      body: "Every design starts at a 300-unit minimum, so a new flavour or a market-stall test run stays affordable. Samples are available from $150 depending on product size, printed or unprinted, so you can check fit and print before production. Once artwork is approved, orders arrive in 12–15 days door-to-door across the USA, UK, Canada and Europe. We are online-only — published address 1500 N Grant St Ste C, Denver, CO 80203, United States — and reachable at +1 (672) 273-0521. Tell us how your product is packed and sold, and we will recommend the right structure for it.",
      links: [
        { label: "Request samples", href: "/samples" },
        { label: "Get a free quote", href: "/get-a-quote" },
      ],
    },
  ],
  faqs: [
    {
      question: "What is the minimum order for custom food and bakery boxes?",
      answer:
        "Our minimum is 300 units per design, across bakery cartons, pouches and rigid gift sets — low enough for seasonal designs and new flavour launches.",
    },
    {
      question: "Can I get a sample before ordering?",
      answer:
        "Yes. Samples start from $150 depending on product size, printed or unprinted, so you can check the fit around your product and the print quality before production.",
    },
    {
      question: "Do you help with design and dielines?",
      answer:
        "Yes, design support is available — structural and dieline design, brand application and print-ready artwork — including space planned for ingredient, nutrition and barcode panels.",
    },
    {
      question: "How long does production and delivery take?",
      answer:
        "Most orders arrive 12–15 days door-to-door from final artwork approval. We ship to the USA, UK, Canada and Europe with tracking on every order.",
    },
    {
      question: "Which format suits coffee, tea or chocolate?",
      answer:
        "Stand-up pouches suit beans, loose leaf and snacks; folding cartons suit bars, sachets and boxed assortments; rigid boxes suit gift sets. Our coffee, tea and chocolate packaging guide compares the options.",
    },
  ],
  guides: [
    { label: "Food & Bakery Packaging Guide", href: "/blog/food-and-bakery-packaging-dallas" },
    { label: "Custom Bakery Boxes", href: "/blog/custom-bakery-boxes-dallas" },
    { label: "Coffee, Tea & Chocolate Packaging", href: "/blog/coffee-tea-chocolate-packaging-dallas" },
  ],
};

export const candle: IndustryLanding = {
  slug: "candle",
  path: "/industries/candle-packaging",
  name: "Candle",
  h1: "Custom Candle Packaging Boxes",
  title: "Custom Candle Boxes Wholesale | 300-Unit Minimums",
  description:
    "Custom candle packaging boxes wholesale: folding cartons and rigid gift boxes sized to your jars, with inserts that keep candles protected. 300-unit minimums, samples from $150, 12–15 day delivery.",
  eyebrow: "Candle",
  intro:
    "A candle is bought with the eyes before it is ever lit. We design and manufacture custom candle packaging boxes — folding cartons sized to your jar or tin, rigid boxes for gift sets, and inserts that keep glass protected in transit — from a 300-unit minimum, with design support included.",
  heroImage: "/images/products/folding-carton/thumbnail.png",
  heroAlt: "Custom candle packaging boxes",
  sections: [
    {
      heading: "Cartons sized to your jar, tin or vessel",
      body: "Candle vessels vary widely, so a stock box rarely fits well. A custom folding carton is built around your exact jar diameter and height, with room planned for the lid and label, so the candle sits snug instead of rattling. Your branding, scent name and care information print on the panels customers read at the shelf and in photos.",
      links: [
        { label: "Custom folding cartons", href: "/products/folding-carton" },
        { label: "Candle box packaging guide", href: "/blog/candle-box-packaging-guide" },
      ],
    },
    {
      heading: "Rigid gift sets for seasons and occasions",
      body: "Candle gift sets, seasonal collections and Valentine's editions suit a rigid box: it holds its shape, presents like a gift before it is opened, and with a fitted insert each candle stays in its own place. At a 300-unit minimum, a limited seasonal scent can have its own box without a warehouse-sized commitment.",
      links: [
        { label: "Custom rigid boxes", href: "/products/rigid" },
        { label: "Valentine's gift box packaging", href: "/blog/valentines-gift-box-packaging" },
      ],
    },
    {
      heading: "Inserts that protect glass in transit",
      body: "Glass jars and heavy wax need protection between your studio and the customer. Custom box inserts hold the vessel centred and separated from the box walls, reducing movement and knocks in shipping. Tell us how your candles are packed and sold, and we will recommend the right structure for the weight and fragility involved.",
      links: [
        { label: "Custom box inserts", href: "/products/box-inserts" },
        { label: "Custom labels & stickers", href: "/products/labels-stickers" },
      ],
    },
    {
      heading: "Low minimums, samples first, fast delivery",
      body: "Every design starts at a 300-unit minimum, so a new scent or seasonal run stays affordable. Samples are available from $150 depending on product size, printed or unprinted, so you can check fit and print before production. Once artwork is approved, orders arrive in 12–15 days door-to-door across the USA, UK, Canada and Europe. We are online-only — published address 1500 N Grant St Ste C, Denver, CO 80203, United States — and reachable at +1 (672) 273-0521.",
      links: [
        { label: "Request samples", href: "/samples" },
        { label: "Get a free quote", href: "/get-a-quote" },
      ],
    },
  ],
  faqs: [
    {
      question: "What is the minimum order for custom candle boxes?",
      answer:
        "Our minimum is 300 units per design, across folding cartons, rigid gift boxes and inserts — low enough for seasonal scents and limited runs.",
    },
    {
      question: "Can I get a sample of my candle packaging before ordering?",
      answer:
        "Yes. Samples start from $150 depending on product size, printed or unprinted, so you can check the fit around your jar and the print quality before production.",
    },
    {
      question: "Do you help with the design and dieline?",
      answer:
        "Yes, design support is available — structural and dieline design, brand application and print-ready artwork — whether you arrive with finished files or just a logo and an idea.",
    },
    {
      question: "How long does production and delivery take?",
      answer:
        "Most orders arrive 12–15 days door-to-door from final artwork approval. We ship to the USA, UK, Canada and Europe with tracking on every order.",
    },
    {
      question: "Which box style suits a candle gift set?",
      answer:
        "Single candles usually suit a folding carton sized to the vessel. Multi-candle sets and seasonal gift editions usually suit a rigid box with a fitted insert so each candle stays in place. Our candle box packaging guide walks through the options.",
    },
  ],
  guides: [
    { label: "Candle Box Packaging Guide", href: "/blog/candle-box-packaging-guide" },
    { label: "Valentine's Gift Box Packaging", href: "/blog/valentines-gift-box-packaging" },
    { label: "Custom Candle Boxes Dallas", href: "/blog/custom-candle-boxes-dallas" },
  ],
};

export const jewelry: IndustryLanding = {
  slug: "jewelry",
  path: "/industries/jewelry-packaging",
  name: "Jewelry",
  h1: "Custom Jewelry Packaging Boxes",
  title: "Custom Jewelry Boxes Wholesale | 300-Unit Minimums",
  description:
    "Custom jewelry packaging boxes wholesale: rigid gift boxes and inserts sized to rings, necklaces and sets, printed with your branding. 300-unit minimums, samples from $150, 12–15 day delivery.",
  eyebrow: "Jewelry",
  intro:
    "Jewelry packaging is part of the gift — it is the first thing opened and often the thing kept. We design and manufacture custom jewelry packaging boxes — rigid boxes sized to the piece, inserts that hold it in place, and outer cartons for shipping — from a 300-unit minimum, with design support included.",
  heroImage: "/images/products/rigid/thumbnail.png",
  heroAlt: "Custom rigid jewelry packaging boxes",
  sections: [
    {
      heading: "Rigid boxes sized to the piece",
      body: "A ring, a pendant and a bracelet set each need a different footprint. Custom rigid jewelry boxes are built to the exact dimensions of the piece and its insert, so the presentation feels deliberate rather than padded out. Your branding prints on the lid and panels customers see when the box is opened and photographed.",
      links: [
        { label: "Custom rigid boxes", href: "/products/rigid" },
        { label: "Custom rigid box cost per unit", href: "/blog/custom-rigid-box-cost-per-unit" },
      ],
    },
    {
      heading: "Inserts that hold jewelry in place",
      body: "An insert keeps a necklace laid out, a ring upright and earrings paired, instead of tangled at the bottom of the box. Custom box inserts are cut to your piece and your box, so the presentation survives shipping and still looks arranged when the lid comes off.",
      links: [
        { label: "Custom box inserts", href: "/products/box-inserts" },
        { label: "Custom labels & stickers", href: "/products/labels-stickers" },
      ],
    },
    {
      heading: "Gift-ready for Valentine's and occasions",
      body: "Jewelry is bought for occasions, and the box carries that moment. Seasonal editions and Valentine's collections suit a dedicated rigid design, and at a 300-unit minimum a limited run does not need a huge commitment. Plan ahead: with 12–15 day delivery after artwork approval, seasonal packaging should be decided well before the occasion.",
      links: [
        { label: "Valentine's gift box packaging", href: "/blog/valentines-gift-box-packaging" },
        { label: "Rigid boxes guide", href: "/blog/rigid-boxes-dallas" },
      ],
    },
    {
      heading: "Low minimums, samples first, fast delivery",
      body: "Every design starts at a 300-unit minimum, so a new collection can launch with its own box. Samples are available from $150 depending on product size, printed or unprinted, so you can check structure and presentation before production. Once artwork is approved, orders arrive in 12–15 days door-to-door across the USA, UK, Canada and Europe. We are online-only — published address 1500 N Grant St Ste C, Denver, CO 80203, United States — and reachable at +1 (672) 273-0521.",
      links: [
        { label: "Request samples", href: "/samples" },
        { label: "Get a free quote", href: "/get-a-quote" },
      ],
    },
  ],
  faqs: [
    {
      question: "What is the minimum order for custom jewelry boxes?",
      answer:
        "Our minimum is 300 units per design, across rigid boxes and inserts — low enough for a new collection or a seasonal edition.",
    },
    {
      question: "Can I get a sample before ordering?",
      answer:
        "Yes. Samples start from $150 depending on product size, printed or unprinted, so you can check the structure, insert fit and presentation before production.",
    },
    {
      question: "Do you help with design and dielines?",
      answer:
        "Yes, design support is available — structural and dieline design, brand application and print-ready artwork — whether you arrive with finished files or just a logo and an idea.",
    },
    {
      question: "How long does production and delivery take?",
      answer:
        "Most orders arrive 12–15 days door-to-door from final artwork approval. We ship to the USA, UK, Canada and Europe with tracking on every order.",
    },
    {
      question: "Which format suits a jewelry set?",
      answer:
        "Single pieces and sets usually suit a rigid box with a fitted insert cut to the piece, so everything stays arranged in transit. Our rigid box cost guide explains what drives the per-unit price.",
    },
  ],
  guides: [
    { label: "Valentine's Gift Box Packaging", href: "/blog/valentines-gift-box-packaging" },
    { label: "Custom Rigid Box Cost Per Unit", href: "/blog/custom-rigid-box-cost-per-unit" },
    { label: "Custom Jewelry Boxes Dallas", href: "/blog/custom-jewelry-boxes-dallas" },
  ],
};
