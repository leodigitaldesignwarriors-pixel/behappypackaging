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
      body: "Every design starts at a 300-unit minimum, so you can launch a new shade or a limited run without committing to thousands of boxes. Samples are available from $150 depending on product size, printed or unprinted, so you can check structure and colour before production. Once artwork is approved, orders arrive in 12–15 days door-to-door across the USA, UK and Canada. We are online-only — published address 1500 N Grant St Ste C, Denver, CO 80203, United States — and reachable at +1 (672) 273-0521.",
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
        "Most orders arrive 12–15 days door-to-door from final artwork approval. We ship to the USA, UK and Canada with tracking on every order.",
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
      body: "Every design starts at a 300-unit minimum, so a new flavour or a market-stall test run stays affordable. Samples are available from $150 depending on product size, printed or unprinted, so you can check fit and print before production. Once artwork is approved, orders arrive in 12–15 days door-to-door across the USA, UK and Canada. We are online-only — published address 1500 N Grant St Ste C, Denver, CO 80203, United States — and reachable at +1 (672) 273-0521. Tell us how your product is packed and sold, and we will recommend the right structure for it.",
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
        "Most orders arrive 12–15 days door-to-door from final artwork approval. We ship to the USA, UK and Canada with tracking on every order.",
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
