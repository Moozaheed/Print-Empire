import { categoryById, productById, products, type Product } from "./catalog";
import { photo } from "../lib/images";

// Content for the Product Details page (#/product/<id>).
// Product titles and descriptions come from Dubai_Printing_Website_SEO_93_Products.xlsx.
// Prices, turnaround times and option presets below are starter defaults — confirm before going live.

export type OptionGroup = { id: string; label: string; choices: string[] };
export type PriceTier = { quantity: number; price: number };
export type GalleryView = { src: string; label: string; focus?: string };
export type Faq = { q: string; a: string };

export type ProductDetails = {
  product: Product;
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

type CategoryDefaults = Pick<ProductDetails, "tag" | "specs" | "faqs"> & {
  groups: OptionGroup[];
  lifestyle: string;
  lifestyleLabel: string;
  first: OptionGroup;
  tiers: [number, number][];
  unit: string;
};

const delivery: Faq[] = [
  { q: "How long will my order take?", a: "Most orders are ready within the production time listed in the specifications, counted from the day you approve your proof." },
  { q: "Do you deliver across the UAE?", a: "Yes. We deliver to all emirates, and you can also collect from our studio. Delivery cost and timing are confirmed with your quote." },
  { q: "Will I see a proof before printing?", a: "Always. We send a free digital proof and only start production once you approve it." },
  { q: "Can I order a sample first?", a: "Yes. Ask for a printed sample with your quote and we will confirm the cost and timing." },
];

const g = (id: string, label: string, choices: string[]): OptionGroup => ({ id, label, choices });

const categoryDefaults: Record<string, CategoryDefaults> = {
  "signage-display": {
    tag: "Signage & Display",
    lifestyle: photo("cat-signage"),
    lifestyleLabel: "Signage & display range",
    first: g("format", "Display Style", ["Standard", "Custom Size", "Illuminated", "Heavy Duty"]),
    groups: [
      g("material", "Material", ["Acrylic", "Aluminium Composite", "PVC Foam", "Stainless Steel"]),
      g("size", "Size", ["Small (up to 1 m)", "Medium (1–2 m)", "Large (2 m+)"]),
      g("finish", "Finishing", ["Matte", "Gloss", "Brushed Metal Effect"]),
    ],
    tiers: [[1, 450], [3, 1200], [5, 1850]],
    unit: "unit",
    specs: [
      ["Artwork", "Vector files at 1:1 or to scale"],
      ["Resolution", "150 DPI at full size for printed panels"],
      ["Colour mode", "CMYK with Pantone matching on request"],
      ["File formats", "AI, PDF, EPS, SVG"],
      ["Bleed", "10 mm on printed panels"],
      ["Installation", "Site survey and installation available across UAE"],
      ["Production time", "5–10 working days after proof approval"],
    ],
    faqs: [{ q: "Do you install signs?", a: "Yes. Our team can survey the site, supply fixings and install. Installation is quoted separately." }, ...delivery],
  },
  "printing-stationery": {
    tag: "Printing & Stationery",
    lifestyle: photo("catalogs"),
    lifestyleLabel: "Printing & stationery range",
    first: g("sides", "Print Sides", ["Single-Sided", "Double-Sided"]),
    groups: [
      g("stock", "Paper Stock", ["150gsm Silk", "250gsm Art Card", "350gsm Premium Matte", "Uncoated"]),
      g("size", "Size", ["Standard", "A4", "A5", "Custom Size"]),
      g("finish", "Finishing", ["Matte Lamination", "Gloss Lamination", "Spot UV / Foil"]),
    ],
    tiers: [[250, 140], [500, 240], [1000, 390]],
    unit: "piece",
    specs: [
      ["Bleed", "3 mm on every edge"],
      ["Safe zone", "Keep text 5 mm inside the trim"],
      ["Resolution", "300 DPI at final size"],
      ["Colour mode", "CMYK (FOGRA39); Pantone references supported"],
      ["File formats", "Press-ready PDF (preferred), AI, PSD, INDD"],
      ["Production time", "3–5 working days after proof approval"],
    ],
    faqs: delivery,
  },
  "stickers-labels-cards": {
    tag: "Stickers, Labels & Cards",
    lifestyle: photo("stickers"),
    lifestyleLabel: "Stickers, labels & cards range",
    first: g("cut", "Format / Cut", ["Die-Cut", "Kiss-Cut Sheet", "Roll", "Standard Card"]),
    groups: [
      g("material", "Material", ["White Vinyl", "Clear Vinyl", "Frosted Film", "PVC / Smart Card"]),
      g("size", "Size", ["50mm", "75mm", "Custom Size"]),
      g("finish", "Finishing", ["Matte", "Gloss", "Raised / Spot UV"]),
    ],
    tiers: [[250, 140], [500, 220], [1000, 360]],
    unit: "piece",
    specs: [
      ["Artwork", "Vector cut path on a separate layer (for custom shapes)"],
      ["Bleed", "3 mm beyond the cut line"],
      ["Resolution", "300 DPI at final size"],
      ["File formats", "AI, EPS, press-ready PDF"],
      ["Production time", "3–6 working days after proof approval"],
    ],
    faqs: delivery,
  },
  "apparel-embroidery": {
    tag: "Apparel & Embroidery",
    lifestyle: photo("cat-apparel"),
    lifestyleLabel: "Apparel & embroidery range",
    first: g("method", "Branding Method", ["Screen Print", "DTF Print", "Embroidery", "Sublimation"]),
    groups: [
      g("colour", "Garment Colour", ["Black", "White", "Navy", "Custom Colour"]),
      g("position", "Placement", ["Front Chest", "Full Front", "Front & Back"]),
      g("sizes", "Sizes", ["Mixed S–XXL", "Uniform Set", "Custom Breakdown"]),
    ],
    tiers: [[25, 690], [50, 1250], [100, 2300]],
    unit: "piece",
    specs: [
      ["Artwork", "Vector, or 300 DPI PNG with transparent background"],
      ["Colour matching", "Pantone references for ink and thread"],
      ["Sizes", "XS–3XL; mixed sizes in one order"],
      ["File formats", "AI, PDF, PNG, SVG"],
      ["Production time", "5–8 working days after proof approval"],
    ],
    faqs: [{ q: "Can I mix sizes in one order?", a: "Yes. Send us the size breakdown with your quote request." }, ...delivery],
  },
  "branding-packaging": {
    tag: "Branding & Packaging",
    lifestyle: photo("cat-packaging"),
    lifestyleLabel: "Branding & packaging range",
    first: g("style", "Format / Style", ["Standard", "Custom Size", "Heavy Duty", "Luxury Finish"]),
    groups: [
      g("material", "Material", ["Kraft / Art Board", "Cast Vinyl", "Woven Fabric", "Custom Material"]),
      g("print", "Print Coverage", ["Logo Only", "Full Colour Outside", "Full Wrap"]),
      g("finish", "Finishing", ["Matte Lamination", "Gloss Lamination", "Foil / Embossing"]),
    ],
    tiers: [[50, 480], [100, 890], [250, 1850]],
    unit: "unit",
    specs: [
      ["Dieline / Template", "Supplied for custom boxes, bags and wraps"],
      ["Bleed", "3–20 mm depending on packaging or wrap format"],
      ["Resolution", "150–300 DPI at final size"],
      ["File formats", "Press-ready PDF, AI, EPS"],
      ["Production time", "5–12 working days after proof approval"],
    ],
    faqs: [{ q: "Can you make a sample first?", a: "Yes. We can produce a prototype or test print before the full run." }, ...delivery],
  },
  "corporate-gifts-engraving": {
    tag: "Corporate Gifts & Engraving",
    lifestyle: photo("corporate-gift-kits"),
    lifestyleLabel: "Corporate gifts & engraving range",
    first: g("branding", "Branding Method", ["UV Full-Colour Print", "Laser Engraving", "Screen Print", "Embossing"]),
    groups: [
      g("colour", "Colour", ["Black", "White", "Silver / Wood", "Brand Colour"]),
      g("packaging", "Presentation", ["Standard Box", "Gift Box", "Custom Sleeve"]),
    ],
    tiers: [[25, 480], [50, 890], [100, 1650]],
    unit: "unit",
    specs: [
      ["Artwork", "Vector logo (AI, EPS, SVG or PDF)"],
      ["Colour matching", "Pantone references for brand colours"],
      ["Branding area", "Confirmed per item with your digital proof"],
      ["Production time", "5–10 working days after proof approval"],
    ],
    faqs: delivery,
  },
};

type ProductEntry = {
  title: string;
  description: string;
  navName?: string;
  first?: OptionGroup;
  groups?: OptionGroup[];
  tiers?: [number, number][];
  unit?: string;
  extraViews?: GalleryView[];
};

const entries: Record<string, ProductEntry> = {
  "exhibition-stands": { title: "Custom Exhibition Stands", description: "Create an inviting exhibition space with a stand designed around your brand, products and event objectives. From branded display panels to coordinated graphics, customize the layout to suit trade shows, conferences and promotional events." },
  "3d-signage": { title: "Custom 3D Signboards", description: "Give your business a distinctive presence with a three-dimensional signboard that brings your logo and lettering to life. Discuss suitable materials, depth, colors and lighting options to match your shopfront, reception or commercial interior." },
  "indoor-signage": { title: "Indoor Signage Solutions", description: "Make interior spaces easier to navigate and more consistent with your brand through custom indoor signs. Design reception signs, room identifiers, directional displays and informational signage around your interior layout and visitor needs." },
  "outdoor-signage": { title: "Outdoor Business Signboards", description: "Make your business identifiable from the street with signage designed for exterior locations. Choose a layout that communicates your company name clearly, and discuss material suitability, dimensions, mounting and visibility for your building or storefront." },
  "custom-flags": { title: "Custom Promotional Flags", description: "Display your brand or event identity with custom printed flags designed for promotional and decorative use. Submit your artwork and discuss the flag shape, dimensions and fabric options according to the intended display location." },
  "name-plates": { title: "Custom Name Plates", description: "Identify rooms, workspaces or equipment with name plates designed around your required wording and visual identity. Select a suitable layout, dimensions, material and mounting approach for residential, commercial or institutional applications." },
  "banners": { title: "Custom Printed Banners", description: "Communicate your message clearly with banners designed for the display location and viewing distance. Customize graphics, dimensions and finishing requirements for events, shop promotions, exhibitions and advertising campaigns." },
  "flags-print-stand": { title: "Custom Flags & Flag Stands", description: "Create a complete branded flag display for exhibitions, storefront promotions and events. Coordinate printed artwork with the flag shape, support stand and base requirements, taking the intended indoor or outdoor display setting into account." },
  "rollup-banners-backdrop-stand": { title: "Roll-Up Banners & Backdrop Stands", description: "Present your brand at events with graphics designed for roll-up banner systems and backdrop stands. Discuss display dimensions, stand type, artwork and setup needs for trade shows, conferences, retail promotions and photography backgrounds." },
  "acrylic-display-stand": { title: "Custom Acrylic Display Stands", description: "Showcase products, brochures or promotional information using acrylic display stands designed around your presentation needs. Discuss dimensions, layout and acrylic thickness according to the items being displayed and the available counter or shelf space." },
  "table-nameplates": { title: "Custom Desk & Table Nameplates", description: "Identify meeting participants, staff desks and reception counters with personalized table nameplates. Customize names, titles and company logos and discuss material, dimensions and freestanding display style to suit your interior environment." },
  "office-nameplates": { title: "Custom Office Nameplates", description: "Create consistent office identification with custom nameplates for rooms, departments and staff. Incorporate company colors, room names and directional information where needed, and discuss material, size and mounting to suit your workplace." },
  "dura-trance-box": { title: "Duratrans Light Boxes", description: "Present promotional photographs and brand graphics using light box displays with suitable backlit artwork. Discuss the graphic dimensions, display frame and illumination requirements to create a coordinated presentation for retail and commercial interiors." },
  "led-neon-signage": { title: "Custom LED Neon Signs", description: "Create expressive signage using LED neon-style lettering and shapes designed around your brand or decorative concept. Discuss wording, colors, dimensions, backing and power requirements for shops, restaurants, events and interior displays." },
  "3d-letter-signage": { title: "Custom 3D Letter Signs", description: "Give your logo and company name a dimensional finish with individually formed letters. Discuss letter size, thickness, material, finish and optional lighting for reception walls, building facades and shopfront branding." },
  "led-screen": { title: "LED Display Screens", description: "Present changing digital content through LED display screens tailored to your advertising or communication needs. Discuss viewing distance, screen dimensions, pixel pitch, location and installation requirements for retail, events and commercial spaces." },
  "magazines": { title: "Custom Printed Magazines", description: "Bring editorial content to life with printed magazines tailored to your publication. Discuss page count, paper selection, cover finish and binding for lifestyle publications, company magazines, promotional editions and community publications." },
  "bookmarks": { title: "Custom Printed Bookmarks", description: "Create practical printed keepsakes with bookmarks featuring artwork, quotes, logos or promotional messages. Choose dimensions and finishing details for bookshops, schools, literary events, giveaways and personalized gifts." },
  "postcards": { title: "Custom Printed Postcards", description: "Send a memorable message with postcards featuring your photographs, illustrations or campaign designs. Customize the front and reverse layouts for direct mail, greetings, tourism promotions, announcements or retail inserts." },
  "letterheads": { title: "Custom Company Letterheads", description: "Maintain a consistent corporate identity across formal communications with customized letterheads. Incorporate your company logo, contact details and brand colors into a clean layout for letters, proposals and business correspondence." },
  "calendars": { title: "Custom Printed Calendars", description: "Keep your brand visible throughout the year with calendars designed around your company artwork or photographs. Discuss wall or desk formats, date layouts, dimensions and binding to suit office use, promotional gifts and personal occasions." },
  "presentation-folders": { title: "Custom Presentation Folders", description: "Organize proposals, brochures and business documents in folders customized with your company branding. Plan the folder size, pocket layout and finish to create a coordinated presentation for client meetings, sales packs and corporate events." },
  "catalogs": { title: "Custom Printed Catalogs", description: "Showcase your products or services through printed catalogs designed for convenient browsing. Arrange product photographs, descriptions and specifications in a consistent layout and discuss page count, paper and binding for your intended audience." },
  "booklets": { title: "Custom Printed Booklets", description: "Present information in a compact, organized format with booklets designed for your content. Discuss page count, paper and binding for company profiles, event programs, product guides, training materials and promotional publications." },
  "greeting-cards": { title: "Custom Greeting Cards", description: "Share thoughtful messages with greeting cards personalized for your recipient or brand. Select artwork, wording, card dimensions and finishing preferences for festive greetings, client appreciation, birthdays and other special occasions." },
  "wedding-cards": { title: "Custom Wedding Invitations", description: "Introduce your celebration with wedding invitations that reflect your preferred theme and style. Personalize names, event details, artwork and typography, and discuss card format, paper and finishing to coordinate with the occasion." },
  "leaflets": { title: "Custom Printed Leaflets", description: "Share useful information in an easy-to-distribute format with customized leaflets. Organize product details, services, offers or instructions into a readable layout and discuss folding, paper and dimensions based on distribution needs." },
  "envelopes": { title: "Custom Printed Envelopes", description: "Give outgoing correspondence a professional appearance with envelopes personalized with company details. Coordinate envelope dimensions, logo placement and print design with letterheads, invitations or promotional mailings for a consistent presentation." },
  "menu-book": { title: "Custom Restaurant Menu Books", description: "Present food and beverage selections in a menu book designed around your restaurant identity. Organize dish names, prices and photographs into a readable layout and discuss size, binding and finish to suit the dining environment." },
  "flyers": { title: "Custom Printed Flyers", description: "Promote your business, products or events with flyers designed to communicate your message quickly. Combine compelling headlines, visuals and contact information in a layout tailored to handouts, mailings, shop promotions and event distribution." },
  "business-cards": { title: "Custom Business Cards", description: "Make a memorable first impression with business cards tailored to your company identity. Include your logo, contact details and brand colors, and discuss card stock, dimensions and finishing options for networking, client meetings and corporate use." },
  "coupons": { title: "Custom Printed Coupons", description: "Encourage repeat visits and promote special offers with printed coupons designed for your campaign. Include offer details, redemption instructions and brand visuals in a clear layout suitable for retail, restaurants and promotional distribution." },
  "gift-vouchers": { title: "Custom Printed Gift Vouchers", description: "Present gift experiences and store credit with vouchers that reflect your business identity. Design a clear layout for value, redemption terms, branding and any required numbering or codes for shops, salons and hospitality businesses." },
  "nfc-cards": { title: "Custom NFC Business Cards", description: "Connect printed branding with digital contact sharing using customized NFC cards. Incorporate your company identity and discuss the chip, destination link and compatibility requirements for networking, staff identification or promotional applications." },
  "raised-printing": { title: "Custom Raised Printing", description: "Add a tactile dimension to selected lettering, logos or graphic elements with raised printing. Discuss the desired texture, artwork detail and compatible print materials for premium stationery, invitations, cards and branded presentation pieces." },
  "pvc-cards": { title: "Custom Printed PVC Cards", description: "Create durable-format plastic cards tailored to your business identification or membership needs. Include branding, names, numbers and other required information, and discuss card dimensions, printing sides and any special encoding requirements separately." },
  "door-hangers": { title: "Custom Printed Door Hangers", description: "Communicate messages at the point of entry with door hangers tailored to your brand or facility. Design clear wording and graphics for hospitality notices, room instructions or local promotional campaigns, with dimensions suited to the intended handle." },
  "hang-tags": { title: "Custom Printed Hang Tags", description: "Communicate product details and reinforce your brand identity with custom hang tags. Incorporate logos, size information, prices or care details and discuss tag dimensions, hole placement and finish for clothing, accessories and retail goods." },
  "product-labels": { title: "Custom Product Labels", description: "Give products a recognizable identity with labels designed around your packaging, brand artwork and required information. Discuss label size, shape, material and adhesive suitability for bottles, jars, boxes or other packaging surfaces." },
  "stickers": { title: "Custom Printed Stickers", description: "Create branded or decorative stickers for packaging, promotions and personal projects. Discuss the artwork, dimensions, shape and intended application surface to choose suitable sticker materials and finishing options for your design." },
  "magnetic-stickers": { title: "Custom Magnetic Stickers", description: "Create removable branding and promotional designs for suitable magnetic surfaces. Customize the artwork, size and shape of magnetic stickers for display boards, giveaways and compatible vehicle panels, taking surface and usage requirements into account." },
  "print-cut-stickers": { title: "Print and Cut Vinyl Stickers", description: "Create printed graphics with contour-cut outlines designed around your artwork. Print and cut stickers can be customized for branded decals, lettering and decorative applications, with material and cutting requirements selected for the intended surface." },
  "one-way-vision-sticker": { title: "One-Way Vision Window Stickers", description: "Use perforated window graphics to display promotional artwork while allowing some visibility through the glass. Discuss viewing conditions, window dimensions and installation requirements for storefronts, office glazing or suitable vehicle windows." },
  "window-black-film": { title: "Black Window Privacy Film", description: "Reduce visibility through selected glass areas with dark window film suited to your privacy requirements. Discuss film opacity, glass compatibility and window measurements for offices, shops and other commercial interiors before selecting a film." },
  "vinyl-stickers": { title: "Custom Vinyl Stickers", description: "Create versatile vinyl graphics for branding, decoration and promotional displays. Customize the size, colors, shape and finish of your artwork and discuss adhesive and surface compatibility for walls, windows, products or signage." },
  "frosted-sticker": { title: "Frosted Glass Stickers", description: "Add privacy and decorative branding to glass partitions with frosted sticker designs. Customize patterns, company logos or lettering for offices, meeting rooms and shop windows, considering glass measurements and the desired level of screening." },
  "print-and-die-cut-stickers": { title: "Custom Die-Cut Stickers", description: "Give individual stickers a distinctive outline that follows your design rather than a standard rectangle. Discuss contour shape, dimensions, material and backing preferences for logo stickers, product packaging, promotional giveaways and custom decals." },
  "safety-coveralls": { title: "Branded Safety Coveralls", description: "Create a consistent team identity with company branding applied to work coveralls. Discuss logo placement and decoration methods suitable for the garment while preserving any required protective features and worksite specifications." },
  "safety-helmets": { title: "Custom Branded Safety Helmets", description: "Identify your workforce with company-branded safety helmets for construction and industrial environments. Discuss compatible logo application methods and helmet specifications before branding, ensuring the selected approach follows the helmet manufacturer's guidance." },
  "safety-jackets": { title: "Branded Safety Jackets & Vests", description: "Make team members recognizable with branded safety jackets or high-visibility vests. Plan company logos, department names and placement while considering the garment's visibility requirements and intended working environment." },
  "cap-printing": { title: "Custom Printed Caps", description: "Create personalized headwear featuring your company logo, team name or campaign design. Printed caps are a practical choice for staff uniforms, sports groups and promotional giveaways; discuss cap styles and appropriate print placement for your artwork." },
  "apron-printing": { title: "Custom Printed Aprons", description: "Give your service team a coordinated look with aprons personalized with company logos or individual names. Design aprons for restaurants, cafes, salons, workshops and promotional events, with artwork placement adapted to the garment style." },
  "hoodie-printing": { title: "Custom Printed Hoodies", description: "Turn hoodies into personalized apparel for your team, business or clothing collection. Incorporate logos, slogans or original graphics and plan print placement on the front, back or sleeves according to the chosen hoodie style." },
  "t-shirt-printing": { title: "Custom Printed T-Shirts", description: "Create T-shirts that represent your brand, event or personal style with customized artwork. Discuss garment colors, sizes, printing methods and placement to suit staff uniforms, promotional campaigns, group events or individual designs." },
  "sports-shorts": { title: "Custom Sports Shorts", description: "Give team sportswear a coordinated identity with shorts featuring club logos, numbers or sponsor artwork. Plan branding positions around the garment cut and discuss decoration options that suit the selected sports fabric." },
  "long-sleeve-sportswear": { title: "Custom Long Sleeve Sportswear", description: "Create branded long sleeve sportswear for clubs, training groups and active teams. Personalize garments with team graphics, names or sponsor details and discuss print placement around the sleeves, chest and back." },
  "sports-jerseys": { title: "Custom Sports Jerseys", description: "Unify your team with sports jerseys personalized with player names, numbers, club colors and sponsor logos. Coordinate the artwork across the team and discuss garment sizing, fabric and decoration requirements before ordering." },
  "tracksuit-jackets": { title: "Custom Tracksuit Jackets", description: "Develop a consistent team look with tracksuit jackets branded for sports clubs, schools or company groups. Add logos, individual names or team graphics and choose artwork placement suited to the jacket construction." },
  "fashion-embroidery": { title: "Custom Fashion Embroidery", description: "Introduce decorative texture and personalized details to garments with custom embroidery. Develop motifs, lettering or patterns that complement your clothing design, and discuss thread colors, stitch detail and suitable fabric placement for each piece." },
  "abaya-embroidery": { title: "Custom Abaya Embroidery", description: "Enhance abayas with embroidered patterns, decorative accents or personalized details designed around the garment. Coordinate thread colors and motif placement with the fabric and overall style for a refined, cohesive appearance." },
  "embroidery-caps": { title: "Custom Embroidered Caps", description: "Build a recognizable brand identity with caps featuring stitched logos, lettering or small decorative motifs. Discuss cap construction, thread colors and embroidery dimensions to suit staff uniforms, clubs and promotional merchandise." },
  "embroidery-hoodies": { title: "Custom Embroidered Hoodies", description: "Give hoodies a textured branded finish with embroidered logos, names or motifs. Plan stitch placement and dimensions around the garment design to create coordinated apparel for staff, teams and merchandise collections." },
  "embroidery-shirts": { title: "Custom Embroidered Shirts", description: "Create professional-looking team shirts with embroidered company logos and personalized names. Coordinate thread colors and logo placement for corporate uniforms, hospitality teams, polo shirts and branded merchandise." },
  "vehicle-graphics": { title: "Vehicle Branding & Graphics", description: "Turn your company vehicle into a mobile advertising space with custom graphics that reflect your brand identity. Plan lettering, logos and promotional visuals around the vehicle shape, whether for a single car, commercial van or business fleet." },
  "wall-branding": { title: "Custom Wall Branding", description: "Transform plain walls into branded spaces with graphics tailored to your interior. Showcase company messages, decorative visuals or promotional designs in offices, retail stores, showrooms and reception areas, with artwork sized to your wall measurements." },
  "canvas-photo-frames": { title: "Canvas Prints & Photo Frames", description: "Display photographs and artwork with canvas prints or framed photo presentations tailored to your space. Choose image dimensions, framing preferences and layout for office interiors, home decor, gallery displays and personalized gifts." },
  "stamps": { title: "Custom Rubber Stamps", description: "Simplify routine document marking with stamps customized for your company's wording and layout. Include business details, logos, approval text or other authorized information, and discuss stamp size, style and ink requirements for office use." },
  "custom-boxes": { title: "Custom Printed Boxes", description: "Present gifts, promotional items or products in boxes designed around your artwork and contents. Discuss dimensions, structure, opening style and branding placement to create a packaging presentation suited to your specific project." },
  "paper-bags": { title: "Custom Printed Paper Bags", description: "Carry your brand beyond the point of sale with paper bags featuring your logo and artwork. Plan bag size, handle style and print layout according to the products being carried, whether for retail, gifts or promotional events." },
  "shopping-bags": { title: "Custom Branded Shopping Bags", description: "Make retail packaging part of the customer experience with shopping bags featuring your brand graphics. Discuss bag construction, capacity, handle options and print placement according to your store, products and presentation requirements." },
  "packaging-boxes": { title: "Custom Product Packaging Boxes", description: "Develop branded packaging that presents your products consistently and fits their dimensions. Discuss box structure, material, artwork and finishing preferences for retail items, product launches and business packaging requirements." },
  "pillow-covers": { title: "Custom Printed Pillow Covers", description: "Refresh a living space, hospitality setting or gift collection with pillow covers featuring personalized graphics. Select artwork, colors and cover dimensions to match an interior theme, special occasion or promotional concept." },
  "table-runners": { title: "Custom Printed Table Runners", description: "Give event tables a coordinated presentation with table runners featuring brand logos, patterns or event messages. Plan the design around table dimensions and display requirements for exhibitions, hospitality, receptions and special occasions." },
  "table-cloths": { title: "Custom Branded Tablecloths", description: "Create a polished table display with a tablecloth customized to your business or event identity. Choose artwork placement, table coverage and dimensions for exhibition booths, promotional counters, hospitality settings and corporate gatherings." },
  "custom-patches": { title: "Custom Fabric Patches", description: "Create distinctive fabric patches for clothing, bags, uniforms or brand collections. Customize the shape, artwork, colors and attachment requirements, and discuss suitable patch construction for your intended use." },
  "embroidery-towels": { title: "Custom Embroidered Towels", description: "Add a personalized touch to towels through embroidered names, monograms or company logos. Create coordinated towel designs for hotels, spas, gyms, corporate gifts and personal occasions, taking fabric texture and embroidery placement into account." },
  "custom-embroidery-patches": { title: "Custom Embroidered Patches", description: "Turn your logo or design into a stitched patch for uniforms, jackets, bags and promotional clothing. Customize thread colors, patch shape, border and attachment requirements to complement the item on which it will be used." },
  "custom-ribbons": { title: "Custom Printed Ribbons", description: "Add a coordinated finishing detail to gifts, packaging and event decorations with personalized ribbons. Incorporate your brand name, logo or celebratory message and choose a color and width that complement the item being wrapped or displayed." },
  "puzzle-printing": { title: "Custom Photo Puzzles", description: "Turn a favorite photograph, illustration or brand graphic into a personalized puzzle. Custom printed puzzles make engaging gifts, promotional giveaways and activity items for special occasions, with artwork and puzzle dimensions selected for your project." },
  "notebook-printing": { title: "Custom Printed Notebooks", description: "Give everyday notes a branded touch with notebooks customized for your company, event or personal collection. Personalize the cover with logos and artwork and discuss page layout, binding and notebook size to suit your intended use." },
  "journals": { title: "Personalized Journals", description: "Make writing and planning more personal with journals customized to reflect a company or individual identity. Design the cover and discuss interior page preferences, size and binding for gifts, workshops or business stationery." },
  "mug-printing": { title: "Custom Logo Mug Printing", description: "Showcase your company identity on mugs designed for daily use, staff gifts and promotional campaigns. Add a business logo, slogan or branded artwork and discuss the mug style and print area before preparing your order." },
  "name-badges": { title: "Custom Name Badges", description: "Help customers identify your team with personalized name badges featuring employee names, job titles and company branding. Design a consistent badge style for retail, hospitality, healthcare or office staff and choose suitable attachment and material options." },
  "corporate-gift-kits": { title: "Custom Corporate Gift Kits", description: "Make client appreciation and employee recognition more personal with coordinated gift kits. Combine branded items, packaging and presentation elements around your occasion, recipient profile and budget, creating a unified look for corporate gifting." },
  "custom-usb-drives": { title: "Branded USB Flash Drives", description: "Share company information or promotional content using USB drives personalized with your logo. Discuss available drive styles, storage capacity, branding placement and packaging to create a practical giveaway for exhibitions, onboarding and client meetings." },
  "lanyards": { title: "Custom Printed Lanyards", description: "Keep identification cards accessible while reinforcing your brand with custom printed lanyards. Coordinate strap colors, logos and text for employees, event attendees, schools or exhibitions, and discuss attachment options based on your badge or card holder." },
  "key-chains": { title: "Personalized Keychains", description: "Keep your brand close at hand with personalized keychains for corporate gifts, souvenir collections and promotional giveaways. Add logos, names or artwork and discuss the shape, material and attachment style that best suits your design." },
  "ceramic-printing": { title: "Custom Ceramic Printing", description: "Personalize ceramic items with artwork, logos or meaningful messages for gifts and decorative displays. Choose your desired ceramic product and discuss the print placement and surface suitability to achieve a design that fits the item." },
  "uv-bottle-printing": { title: "Custom UV Bottle Printing", description: "Make reusable bottles more distinctive with personalized UV-printed designs. Add names, logos or artwork for corporate gifting, teams and promotional events, and discuss the bottle surface, shape and suitable print area for your project." },
  "customized-mug": { title: "Personalized Photo Mugs", description: "Turn memorable moments into practical keepsakes with mugs customized with photographs, names or personal messages. Create gifts for birthdays, anniversaries and celebrations, and discuss artwork positioning and mug styles to match the occasion." },
  "wooden-engraving": { title: "Custom Wood Engraving", description: "Add personalized details to wooden items with engraved logos, names or decorative artwork. Use wood engraving for branded gifts, plaques, display pieces and keepsakes, and discuss the wood surface and design detail before production." },
  "pen-engraving": { title: "Personalized Pen Engraving", description: "Give writing instruments a professional and personal finish with engraved names or company branding. Customized pens are suitable for client gifts, staff recognition and business events, with engraving placement adapted to the selected pen style." },
  "engraving-plates": { title: "Custom Engraved Plates", description: "Create identification or commemorative plates with lettering and graphics engraved to your specifications. Plan the wording, size, material and finish for office identifiers, equipment labels, awards or presentation plaques." },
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
    groups: [entry.first ?? defaults.first, ...(entry.groups ?? defaults.groups)],
    unit: entry.unit ?? defaults.unit,
    tiers: (entry.tiers ?? defaults.tiers).map(([quantity, price]) => ({ quantity, price })),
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
