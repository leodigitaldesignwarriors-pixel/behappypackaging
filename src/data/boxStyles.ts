/** Box styles shown on /box-styles. Drawings live in /public/images/box-styles/<slug>.webp. */

export type BoxStyleGroup = "tuck" | "tray" | "double-wall" | "display" | "carry" | "sleeve" | "insert";

export interface BoxStyle {
  slug: string;
  name: string;
  group: BoxStyleGroup;
  summary: string;
  /** Product slug pre-selected in the quote form. */
  product: "folding-carton" | "corrugated" | "mailer-boxes" | "rigid" | "display" | "box-inserts";
  /** Page of the free box template generator, when it has this style. */
  template?: string;
}

const TOOL = "/box-template-generator";

export const boxStyleGroups: { id: BoxStyleGroup; label: string }[] = [
  { id: "tuck", label: "Tuck end cartons" },
  { id: "tray", label: "Trays & cake boxes" },
  { id: "double-wall", label: "Double wall & mailers" },
  { id: "display", label: "Display boxes" },
  { id: "carry", label: "Gable & carry boxes" },
  { id: "sleeve", label: "Sleeves & folders" },
  { id: "insert", label: "Partitions" },
];

export const boxStyles: BoxStyle[] = [
  { slug: "snap-lock-bottom", name: "Snap Lock Bottom (1-2-3)", group: "tuck", product: "folding-carton", template: `${TOOL}/snap-lock-bottom-box-template`,
    summary: "Four base flaps lock together without glue. Good for candles, jars and bottles." },
  { slug: "two-piece-box", name: "Two-Piece Box", group: "tray", product: "rigid", template: `${TOOL}/box-with-lid-template`,
    summary: "A base with a separate lift-off lid. A classic for gifts, apparel and chocolates." },
  { slug: "four-corner-cake-box", name: "Four-Corner Cake Box", group: "tray", product: "folding-carton",
    summary: "Four glued corners and an attached lid with loose flaps. Pops up quickly behind the counter." },
  { slug: "four-corner-tray", name: "Four-Corner Tray", group: "tray", product: "folding-carton", template: `${TOOL}/open-tray-template`,
    summary: "An open tray with glued corners for food, samples and shelf packs." },
  { slug: "six-corner-cake-box", name: "Six-Corner Cake Box", group: "tray", product: "folding-carton",
    summary: "The lid has its own glued corners, so it closes neatly over the base." },
  { slug: "briefcase-box", name: "Briefcase Box", group: "carry", product: "folding-carton",
    summary: "A slim box with a carry handle on the long edge, for kits, books and event packs." },
  { slug: "disc-folder", name: "Disc Folder", group: "sleeve", product: "folding-carton",
    summary: "Three square panels with a glued pocket for a disc, card or booklet." },
  { slug: "dispenser-box", name: "Auto Bottom Dispenser Box", group: "display", product: "folding-carton",
    summary: "A pre-glued base that opens in one move, with a front opening to take items one at a time." },
  { slug: "counter-display-box", name: "Counter Display Box", group: "display", product: "display", template: `${TOOL}/counter-display-box-template`,
    summary: "A low front, sloping sides and a tall printed header for impulse buys at the till." },
  { slug: "double-wall-box-with-lid", name: "Double Wall Box with Lid", group: "double-wall", product: "mailer-boxes",
    summary: "Folded-over walls on three sides and a hinged lid. Sturdy, with no raw edges on show." },
  { slug: "double-wall-tray", name: "Double Wall Tray", group: "double-wall", product: "folding-carton",
    summary: "Every wall folds over to double thickness for a strong, smooth-edged tray." },
  { slug: "double-wall-tuck-front", name: "Double Wall Tuck Front", group: "double-wall", product: "mailer-boxes",
    summary: "Side ears lock the front flap in place, so the lid stays shut in the post." },
  { slug: "double-wall-tuck-top", name: "Double Wall Tuck Top", group: "double-wall", product: "mailer-boxes",
    summary: "Double side walls with a simple tuck-in lid that opens and closes many times." },
  { slug: "double-wall-display-lid", name: "Double Wall Box with Display Lid", group: "display", product: "display",
    summary: "The shaped lid stands up behind the product and becomes the printed header." },
  { slug: "fence-partitions", name: "Fence Partitions", group: "insert", product: "box-inserts",
    summary: "Slotted dividers that keep bottles, jars and glasses from touching inside a box." },
  { slug: "gable-bag-tuck-top", name: "Gable Bag with Tuck Top", group: "carry", product: "folding-carton",
    summary: "A bag-shaped carton. The top flap folds over the ridge and tucks in to close it." },
  { slug: "gable-bag-tuck-end", name: "Gable Bag with Tuck End", group: "carry", product: "folding-carton",
    summary: "A bag-shaped carton with a hand hole at the top and a tuck-in base." },
  { slug: "gable-box", name: "Gable Box", group: "carry", product: "folding-carton", template: `${TOOL}/gable-box-template`,
    summary: "The roof folds up into a carry handle. Popular for party favors, lunches and gift sets." },
  { slug: "hexagon-box", name: "Hexagon Box", group: "tuck", product: "folding-carton", template: `${TOOL}/hexagon-box-template`,
    summary: "Six equal sides that stand out on the shelf, for candles, sweets and gifts." },
  { slug: "mailer-box", name: "Mailer Box", group: "double-wall", product: "mailer-boxes", template: TOOL,
    summary: "The self-locking shipping box for online orders and subscriptions. No tape needed to build it." },
  { slug: "mailer-display-box", name: "Mailer Display Box", group: "display", product: "display",
    summary: "Ships closed, then the lid folds up to make a shelf display with a low front." },
  { slug: "pillow-box", name: "Pillow Box", group: "sleeve", product: "folding-carton", template: `${TOOL}/pillow-box-template`,
    summary: "Curved ends fold in to close it. A light choice for jewelry, soap and small gifts." },
  { slug: "punch-partition", name: "Punch Partition", group: "insert", product: "box-inserts",
    summary: "A raised insert with cut-outs that hold vials, bottles or cupcakes upright." },
  { slug: "reverse-tuck-box", name: "Reverse Tuck Box", group: "tuck", product: "folding-carton", template: `${TOOL}/reverse-tuck-end-box-template`,
    summary: "Top and bottom flaps tuck in opposite directions, which uses less board per sheet." },
  { slug: "hang-tab-box", name: "Reverse Tuck Hang Tab Box", group: "tuck", product: "folding-carton",
    summary: "A reverse tuck carton with a punched back panel to hang on a retail hook." },
  { slug: "seal-end-box", name: "Seal End Box", group: "tuck", product: "folding-carton",
    summary: "Both ends are glued shut. Strong and quick to run on a packing line." },
  { slug: "side-lock-four-corner", name: "Side Lock Four-Corner Box", group: "tray", product: "folding-carton",
    summary: "Tabs on the lid lock into slots in the sides, so the box stays closed without tape." },
  { slug: "box-sleeve", name: "Box Sleeve", group: "sleeve", product: "folding-carton", template: `${TOOL}/box-sleeve-template`,
    summary: "An open-ended wrap that adds branding to a tray, a box or a set of products." },
  { slug: "sleeve-and-tray", name: "Sleeve and Tray Box", group: "sleeve", product: "folding-carton", template: `${TOOL}/drawer-box-template`,
    summary: "A tray slides out of a printed sleeve like a drawer, for a slow reveal." },
  { slug: "straight-tuck-box", name: "Straight Tuck Box", group: "tuck", product: "folding-carton", template: `${TOOL}/straight-tuck-end-box-template`,
    summary: "Both flaps tuck to the back, so the front shows no cut edges. Ideal for window boxes." },
];
