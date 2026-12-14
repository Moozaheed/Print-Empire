import { categoryById, productById, products, type Product } from "./catalog";
import { photo } from "../lib/images";

// Content for the Product Details page (#/product/<id>).
//
// IMPORTANT: prices, turnaround times and delivery answers below are SAMPLE values
// written to fill the layout. Brochure prices (245 / 390 / 680) came from the brief;
// every other price is a placeholder. Confirm them with Print Empire before going live.
// Prices are in UAE dirham (AED).

export type OptionGroup = { id: string; label: string; choices: string[] };
export type PriceTier = { quantity: number; price: number };
export type GalleryView = { src: string; label: string; /** Zoom into part of the photo, e.g. "30% 40%". */ focus?: string };
export type Faq = { q: string; a: string };

export type ProductDetails = {
  product: Product;
  /** Shown in the breadcrumb. */
  navName: string;
  tag: string;
  title: string;
  description: string;
  groups: OptionGroup[];
  unit: string;
  tiers: PriceTier[];
  specs: [string, string][];
  faqs: Faq[];
  gallery: GalleryView[];
};

type CategoryDefaults = Pick<ProductDetails, "tag" | "specs" | "faqs"> & { groups: OptionGroup[]; lifestyle: string; lifestyleLabel: string };

const delivery: Faq[] = [
  { q: "How long will my order take?", a: "Most orders are ready within the production time listed in the specifications, counted from the day you approve your proof." },
  { q: "Do you deliver across the UAE?", a: "Yes. We deliver to all emirates, and you can also collect from our studio. Delivery cost and timing are confirmed with your quote." },
  { q: "Will I see a proof before printing?", a: "Always. We send a free digital proof and only start production once you approve it." },
  { q: "Can I order a sample first?", a: "Yes. Ask for a printed sample with your quote and we will confirm the cost and timing." },
];

const categoryDefaults: Record<string, CategoryDefaults> = {
  printing: {
    tag: "Printing / Marketing",
    lifestyle: photo("catalogues"),
    lifestyleLabel: "Printing range",
    groups: [
      { id: "stock", label: "Paper Stock", choices: ["150gsm Silk", "250gsm Premium Gloss", "Recycled Matte", "Uncoated"] },
      { id: "size", label: "Size", choices: ["A4 (Standard)", "A5", "DL (99x210mm)"] },
      { id: "finish", label: "Finishing", choices: ["Matte Lamination", "Gloss UV", "Gold Foil Accents"] },
    ],
    specs: [
      ["Bleed", "3 mm on every edge"],
      ["Safe zone", "Keep text 5 mm inside the trim"],
      ["Resolution", "300 DPI at final size"],
      ["Colour mode", "CMYK (FOGRA39); add Pantone references for brand colours"],
      ["File formats", "Press-ready PDF (preferred), AI, PSD, INDD"],
      ["Fonts", "Outlined or embedded"],
      ["Production time", "3–5 working days after proof approval"],
    ],
    faqs: delivery,
  },
  signage: {
    tag: "Signage / Display",
    lifestyle: photo("cat-signage"),
    lifestyleLabel: "Signage range",
    groups: [
      { id: "material", label: "Material", choices: ["Acrylic", "Aluminium Composite", "PVC Foam", "Stainless Steel"] },
      { id: "size", label: "Size", choices: ["Small (up to 1 m)", "Medium (1–2 m)", "Large (2 m+)"] },
      { id: "finish", label: "Finishing", choices: ["Matte", "Gloss", "Brushed Metal Effect"] },
    ],
    specs: [
      ["Artwork", "Vector files at 1:1 or to scale"],
      ["Resolution", "150 DPI at full size for printed panels"],
      ["Colour mode", "CMYK with Pantone matching on request"],
      ["File formats", "AI, PDF, EPS, SVG"],
      ["Bleed", "10 mm on printed panels"],
      ["Installation", "Site survey and installation available"],
      ["Production time", "5–10 working days after proof approval"],
    ],
    faqs: [{ q: "Do you install signs?", a: "Yes. Our team can survey the site, supply fixings and install. Installation is quoted separately." }, ...delivery],
  },
  branding: {
    tag: "Branding / Environments",
    lifestyle: photo("indoor"),
    lifestyleLabel: "Branded interior",
    groups: [
      { id: "material", label: "Vinyl", choices: ["Cast Vinyl", "Calendered Vinyl", "Perforated Vinyl", "Frosted Film"] },
      { id: "coverage", label: "Coverage", choices: ["Logo & Lettering", "Partial Wrap", "Full Coverage"] },
      { id: "finish", label: "Finishing", choices: ["Matte Laminate", "Gloss Laminate", "Anti-Graffiti"] },
    ],
    specs: [
      ["Artwork", "Vector preferred; images 150 DPI at full size"],
      ["Measurements", "We measure on site or supply a template"],
      ["Colour mode", "CMYK with Pantone matching on request"],
      ["File formats", "AI, PDF, EPS"],
      ["Bleed", "20 mm around wrapped areas"],
      ["Installation", "Professional application included in quotes"],
      ["Production time", "5–7 working days after proof approval"],
    ],
    faqs: [{ q: "Will the vinyl damage my surface?", a: "No. We use removable adhesives on suitable surfaces and can remove graphics cleanly later." }, ...delivery],
  },
  gifts: {
    tag: "Corporate Gifts / Branding",
    lifestyle: photo("gift-kits"),
    lifestyleLabel: "Gift range",
    groups: [
      { id: "branding", label: "Branding Method", choices: ["Full-Colour Print", "Laser Engraving", "Embossing", "Screen Print"] },
      { id: "colour", label: "Colour", choices: ["Black", "White", "Brand Colour", "Natural"] },
      { id: "packaging", label: "Presentation", choices: ["Standard Box", "Gift Box", "Custom Sleeve"] },
    ],
    specs: [
      ["Artwork", "Vector logo (AI, EPS, SVG or PDF)"],
      ["Colour matching", "Pantone references for brand colours"],
      ["Branding area", "Confirmed per item with your proof"],
      ["Minimum order", "Varies by item; see quantity options"],
      ["Production time", "7–10 working days after proof approval"],
    ],
    faqs: delivery,
  },
  packaging: {
    tag: "Packaging / Retail",
    lifestyle: photo("cat-packaging"),
    lifestyleLabel: "Packaging range",
    groups: [
      { id: "material", label: "Material", choices: ["Kraft Board", "White Board", "Rigid Board", "Recycled Board"] },
      { id: "print", label: "Print", choices: ["1 Colour", "Full Colour Outside", "Full Colour Inside & Out"] },
      { id: "finish", label: "Finishing", choices: ["Matte Lamination", "Spot UV", "Gold Foil Accents"] },
    ],
    specs: [
      ["Dieline", "We supply the dieline for your size"],
      ["Bleed", "3 mm around every panel"],
      ["Resolution", "300 DPI at final size"],
      ["Colour mode", "CMYK; Pantone on request"],
      ["File formats", "Press-ready PDF, AI"],
      ["Production time", "7–12 working days after proof approval"],
    ],
    faqs: [{ q: "Can you make a sample box first?", a: "Yes. We can make a plain or printed prototype before the full run." }, ...delivery],
  },
  apparel: {
    tag: "Apparel / Uniforms",
    lifestyle: photo("cat-apparel"),
    lifestyleLabel: "Apparel range",
    groups: [
      { id: "method", label: "Print Method", choices: ["Screen Print", "DTF Print", "Embroidery", "Heat Transfer"] },
      { id: "colour", label: "Garment Colour", choices: ["Black", "White", "Navy", "Custom Colour"] },
      { id: "position", label: "Print Position", choices: ["Front Chest", "Full Front", "Front & Back"] },
    ],
    specs: [
      ["Artwork", "Vector, or 300 DPI PNG with transparent background"],
      ["Colour matching", "Pantone references for ink and thread"],
      ["Sizes", "XS–3XL; mixed sizes in one order"],
      ["File formats", "AI, PDF, PNG, SVG"],
      ["Care", "Wash inside out at 30°C"],
      ["Production time", "5–8 working days after proof approval"],
    ],
    faqs: [{ q: "Can I mix sizes in one order?", a: "Yes. Send us the size breakdown with your quote request." }, ...delivery],
  },
};

type ProductEntry = {
  title: string;
  description: string;
  first: OptionGroup;
  tiers: [number, number][];
  unit?: string;
  navName?: string;
  /** Replace the category's option groups (other than the first). */
  groups?: OptionGroup[];
  /** Extra real photos for the gallery, e.g. [{ src: photo("catalogues"), label: "Booklet format" }]. */
  extraViews?: GalleryView[];
};

const g = (id: string, label: string, choices: string[]): OptionGroup => ({ id, label, choices });

const entries: Record<string, ProductEntry> = {
  "business-cards": {
    title: "Premium Business Cards",
    description: "Sharp, heavyweight cards that make a confident first impression, with finishes that feel as good as they look.",
    first: g("style", "Card Style", ["Standard", "Square", "Rounded Corners", "Folded"]),
    groups: [
      g("stock", "Paper Stock", ["350gsm Silk", "400gsm Premium Matte", "Textured Linen", "Recycled Kraft"]),
      g("size", "Size", ["90x50mm (Standard)", "85x55mm (Euro)", "55x55mm (Square)"]),
      g("finish", "Finishing", ["Matte Lamination", "Spot UV", "Gold Foil Accents"]),
    ],
    tiers: [[250, 95], [500, 140], [1000, 220]],
  },
  flyers: {
    title: "Flyers & Leaflets",
    description: "Bright, full-colour flyers for launches, menus and promotions, printed fast on the stock that suits your message.",
    first: g("sides", "Print Sides", ["Single-Sided", "Double-Sided"]),
    tiers: [[500, 160], [1000, 250], [2500, 480]],
  },
  brochures: {
    title: "Custom Folded Brochures & Booklets",
    navName: "Brochures & Catalogues",
    description: "Tell your story in print. Crisp folded brochures and bound booklets on premium stocks, made to be picked up, kept and passed on.",
    first: g("format", "Format & Fold", ["Tri-Fold", "Half-Fold", "Z-Fold", "Spiral Bound Booklet"]),
    tiers: [[500, 245], [1000, 390], [2000, 680]],
    extraViews: [{ src: photo("catalogues"), label: "Booklet and catalogue format" }],
  },
  catalogues: {
    title: "Product Catalogues",
    navName: "Brochures & Catalogues",
    description: "Showcase your full range in a bound catalogue with a heavyweight cover and consistent colour on every page.",
    first: g("binding", "Binding", ["Saddle Stitch", "Perfect Bound", "Spiral Bound", "Wire-O"]),
    groups: [
      g("pages", "Pages", ["12 Pages", "24 Pages", "48 Pages"]),
      g("size", "Size", ["A4 (Standard)", "A5", "Square 210mm"]),
      g("finish", "Cover Finishing", ["Matte Lamination", "Gloss UV", "Soft-Touch"]),
    ],
    tiers: [[100, 620], [250, 1180], [500, 1990]],
    extraViews: [{ src: photo("brochures"), label: "Folded brochure format" }],
  },
  stationery: {
    title: "Branded Stationery Sets",
    description: "Letterheads, envelopes and compliment slips that keep every piece of correspondence on brand.",
    first: g("item", "Item", ["Letterhead", "Envelope", "Compliment Slip", "Full Set"]),
    groups: [
      g("stock", "Paper Stock", ["100gsm Bond", "120gsm Premium Uncoated", "Recycled"]),
      g("finish", "Finishing", ["None", "Embossed Logo", "Gold Foil Accents"]),
    ],
    tiers: [[250, 180], [500, 290], [1000, 470]],
  },
  stickers: {
    title: "Custom Stickers & Decals",
    description: "Die-cut, sheet and frosted window stickers in any shape, for packaging, laptops, shopfronts and giveaways.",
    first: g("cut", "Cut Style", ["Die-Cut", "Kiss-Cut Sheet", "Circle", "Rectangle"]),
    groups: [
      g("material", "Material", ["White Vinyl", "Clear Vinyl", "Frosted Glass Film", "Paper"]),
      g("size", "Size", ["50mm", "75mm", "100mm"]),
      g("finish", "Finishing", ["Matte", "Gloss", "Holographic"]),
    ],
    tiers: [[250, 120], [500, 190], [1000, 310]],
  },
  banners: {
    title: "Roll-Up & Event Banners",
    description: "Portable roll-up stands and large-format banners that set up in seconds and stand out across the room.",
    first: g("type", "Banner Type", ["Roll-Up Stand", "PVC Banner", "Fabric Banner", "Backdrop Wall"]),
    groups: [
      g("size", "Size", ["85x200cm", "100x200cm", "120x200cm"]),
      g("finish", "Finishing", ["Matte", "Anti-Glare", "Double-Sided"]),
    ],
    tiers: [[1, 290], [3, 780], [5, 1200]],
    unit: "stand",
  },
  "3d-signs": {
    title: "3D Dimensional Signs",
    description: "Raised letters and logos in acrylic and metal that give reception walls and shopfronts real presence.",
    first: g("type", "Sign Type", ["Raised Acrylic", "Built-Up Metal", "Halo-Lit", "Front-Lit"]),
    tiers: [[1, 1450], [2, 2700], [3, 3900]],
    unit: "sign",
  },
  "neon-signs": {
    title: "Custom LED Neon Signs",
    description: "Energy-efficient LED neon in any colour or script, ideal for feature walls, events and shop windows.",
    first: g("style", "Style", ["Script Text", "Logo", "Icon", "Text & Icon"]),
    groups: [
      g("colour", "Neon Colour", ["Warm White", "Pink", "Purple", "RGB Colour-Changing"]),
      g("size", "Size", ["60cm", "90cm", "120cm"]),
      g("backing", "Backing", ["Clear Acrylic", "Black Acrylic", "Cut to Shape"]),
    ],
    tiers: [[1, 690], [2, 1290], [3, 1850]],
    unit: "sign",
  },
  "light-boxes": {
    title: "Illuminated Light Boxes",
    description: "Slim LED light boxes with changeable graphics for shopfronts, menus and wayfinding.",
    first: g("type", "Light Box Type", ["Single-Sided", "Double-Sided", "Fabric Frame", "Projecting"]),
    tiers: [[1, 1250], [2, 2350], [4, 4400]],
    unit: "box",
  },
  "vehicle-graphics": {
    title: "Vehicle Graphics & Wraps",
    description: "Turn every journey into advertising with durable cast-vinyl graphics, fitted by our installation team.",
    first: g("vehicle", "Vehicle", ["Car", "Van", "Pickup", "Truck"]),
    tiers: [[1, 1800], [2, 3400], [5, 8000]],
    unit: "vehicle",
  },
  "wall-graphics": {
    title: "Office & Wall Graphics",
    description: "Printed murals and cut-vinyl lettering that bring your brand story onto office and retail walls.",
    first: g("type", "Graphic Type", ["Full Mural", "Cut Lettering", "Wallpaper", "Acoustic Panel Print"]),
    tiers: [[5, 650], [10, 1200], [20, 2200]],
    unit: "m²",
  },
  "window-graphics": {
    title: "Window & Glass Graphics",
    description: "Frosted privacy film, one-way vision and full-colour window graphics for shopfronts and offices.",
    first: g("type", "Graphic Type", ["Frosted Film", "One-Way Vision", "Full Colour", "Cut Vinyl Lettering"]),
    tiers: [[5, 480], [10, 890], [20, 1650]],
    unit: "m²",
  },
  "gift-kits": {
    title: "Curated Corporate Gift Kits",
    description: "Ready-to-give branded kits for clients, events and onboarding, packed and presented with care.",
    first: g("kit", "Kit", ["Welcome Kit", "Executive Kit", "Eco Kit", "Custom Kit"]),
    tiers: [[25, 2250], [50, 4200], [100, 7900]],
    unit: "kit",
  },
  drinkware: {
    title: "Branded Mugs & Drinkware",
    description: "Mugs, tumblers and bottles printed or engraved with your logo, built for everyday use.",
    first: g("item", "Item", ["Ceramic Mug", "Travel Tumbler", "Steel Bottle", "Glass Cup"]),
    tiers: [[25, 450], [50, 820], [100, 1500]],
  },
  engraving: {
    title: "Laser Engraved Gifts & Awards",
    description: "Precise laser engraving on wood, metal, leather and acrylic for awards, plaques and keepsakes.",
    first: g("material", "Material", ["Wood", "Metal", "Leather", "Acrylic"]),
    groups: [
      g("item", "Item", ["Plaque", "Award", "Desk Accessory", "Keychain"]),
      g("packaging", "Presentation", ["Standard Box", "Gift Box", "Velvet Pouch"]),
    ],
    tiers: [[10, 380], [25, 850], [50, 1550]],
  },
  "custom-boxes": {
    title: "Custom Printed Boxes",
    description: "Mailer, product and rigid gift boxes made to your size, printed to turn unboxing into a moment.",
    first: g("style", "Box Style", ["Mailer Box", "Tuck-End Box", "Rigid Gift Box", "Sleeve Box"]),
    tiers: [[100, 690], [250, 1450], [500, 2600]],
    unit: "box",
  },
  bags: {
    title: "Branded Paper Bags",
    description: "Kraft and premium paper bags with your branding, for retail, events and gifting.",
    first: g("style", "Bag Style", ["Twisted Handle", "Flat Handle", "Rope Handle Luxury", "Die-Cut Handle"]),
    groups: [
      g("material", "Material", ["Brown Kraft", "White Kraft", "Coated Art Paper"]),
      g("size", "Size", ["Small", "Medium", "Large"]),
      g("finish", "Finishing", ["Matte Lamination", "Spot UV", "Gold Foil Accents"]),
    ],
    tiers: [[100, 420], [250, 890], [500, 1580]],
    unit: "bag",
  },
  labels: {
    title: "Product Labels",
    description: "Roll and sheet labels for jars, bottles and packaging, in finishes that survive the shelf.",
    first: g("format", "Format", ["Roll Labels", "Sheet Labels", "Die-Cut Shapes"]),
    groups: [
      g("material", "Material", ["White Paper", "White Vinyl", "Clear Vinyl", "Kraft Paper"]),
      g("size", "Size", ["40mm", "60mm", "90mm"]),
      g("finish", "Finishing", ["Matte", "Gloss", "Gold Foil Accents"]),
    ],
    tiers: [[500, 210], [1000, 340], [2500, 690]],
    unit: "label",
  },
  "t-shirts": {
    title: "Custom Printed T-Shirts",
    description: "Comfortable cotton tees printed or embroidered with your design, for teams, events and merch.",
    first: g("fit", "Fit", ["Classic Crew", "Slim Fit", "Oversized", "V-Neck"]),
    tiers: [[25, 690], [50, 1250], [100, 2300]],
    unit: "shirt",
  },
  caps: {
    title: "Embroidered Caps",
    description: "Structured and relaxed caps with crisp embroidered logos that your team will actually wear.",
    first: g("style", "Cap Style", ["Baseball Cap", "Trucker Cap", "Snapback", "Bucket Hat"]),
    groups: [
      g("method", "Branding", ["3D Embroidery", "Flat Embroidery", "Woven Patch"]),
      g("colour", "Cap Colour", ["Black", "White", "Navy", "Custom Colour"]),
    ],
    tiers: [[25, 525], [50, 950], [100, 1750]],
    unit: "cap",
  },
  uniforms: {
    title: "Branded Staff Uniforms",
    description: "Polo shirts, workwear and hospitality uniforms with embroidered branding that lasts through daily wear.",
    first: g("garment", "Garment", ["Polo Shirt", "Work Shirt", "Jacket", "Apron"]),
    tiers: [[25, 1125], [50, 2100], [100, 3900]],
    unit: "piece",
  },
};

export const formatNumber = (value: number) => value.toLocaleString("en-US");

export function getProductDetails(id: string): ProductDetails | null {
  const product = products.find((item) => item.id === id);
  const entry = entries[id];
  if (!product || !entry) return null;
  const defaults = categoryDefaults[product.categoryId];
  const gallery: GalleryView[] = [
    { src: product.image, label: `${product.name}: main view` },
    { src: product.image, label: `${product.name}: close-up detail`, focus: "35% 40%" },
    ...(entry.extraViews ?? []),
    { src: product.image, label: `${product.name}: finish detail`, focus: "70% 65%" },
    { src: defaults.lifestyle === product.image ? photo("exhibition") : defaults.lifestyle, label: defaults.lifestyleLabel },
  ].slice(0, 4);

  return {
    product,
    navName: entry.navName ?? product.name,
    tag: defaults.tag,
    title: entry.title,
    description: entry.description,
    groups: [entry.first, ...(entry.groups ?? defaults.groups)],
    unit: entry.unit ?? "unit",
    tiers: entry.tiers.map(([quantity, price]) => ({ quantity, price })),
    specs: defaults.specs,
    faqs: defaults.faqs,
    gallery,
  };
}

/** Up to `count` related products: same category first, then other popular items. */
export function relatedProducts(id: string, count = 4): Product[] {
  const product = productById(id);
  const same = products.filter((item) => item.categoryId === product.categoryId && item.id !== id);
  const others = products.filter((item) => item.categoryId !== product.categoryId);
  return [...same, ...others].slice(0, count);
}

export const categoryLabel = (id: string) => categoryById(id).label;
