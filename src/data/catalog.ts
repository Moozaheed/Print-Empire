import { photo } from "../lib/images";
// Single source of truth for categories and every individual product (6 categories, 94 products).
// Photos are Print Empire's own product images from D:\Personal\Print Empire\Items,
// stored as optimised WebP in src/assets/img (see src/lib/images.ts).

export type Category = {
  id: string;
  label: string;
  headline: string;
  accent: string;
  /** Short line shown under the title on the "Quality in Every Solution" cards. */
  description: string;
  image: string;
  position: string;
};

export type Product = {
  id: string;
  name: string;
  categoryId: Category["id"];
  image: string;
  position: string;
};

export const categories: Category[] = [
  { id: "signage-display", label: "Signage & Display", headline: "Signs people", accent: "can't miss", description: "3D signs, LED neon, exhibition stands, banners and nameplates built to stand out.", image: photo("cat-signage-display"), position: "50%" },
  { id: "printing-stationery", label: "Printing & Stationery", headline: "Print that builds", accent: "your empire", description: "Crisp business cards, flyers, catalogs, booklets and corporate stationery.", image: photo("cat-printing-stationery"), position: "50%" },
  { id: "stickers-labels-cards", label: "Stickers & Cards", headline: "Stick, tag and", accent: "connect fast", description: "Die-cut vinyl stickers, frosted window film, product labels, hang tags and NFC/PVC cards.", image: photo("cat-stickers-cards"), position: "50%" },
  { id: "apparel-embroidery", label: "Apparel & Embroidery", headline: "Wear your brand", accent: "proudly", description: "Custom tees, hoodies, caps, sportswear, safety wear and precision embroidery.", image: photo("cat-apparel-embroidery"), position: "50%" },
  { id: "branding-packaging", label: "Branding & Packaging", headline: "Packaging worth", accent: "keeping", description: "Vehicle wraps, wall branding, custom boxes, bags, patches and event textiles.", image: photo("cat-branding-packaging"), position: "50%" },
  { id: "corporate-gifts-engraving", label: "Corporate Gifts", headline: "Gifts they", accent: "will keep", description: "Gift kits, drinkware, USBs, lanyards, notebooks and precision laser engraving.", image: photo("cat-corporate-gifts"), position: "50%" },
];

const p = (id: string, name: string, categoryId: string, image: string, position: string): Product => ({
  id,
  name,
  categoryId,
  image,
  position,
});

export const products: Product[] = [
  p("exhibition-stands", "Exhibition Stands", "signage-display", photo("exhibition-stands"), "1%"),
  p("3d-signage", "3D Signage", "signage-display", photo("3d-signage"), "2%"),
  p("indoor-signage", "Indoor Signage", "signage-display", photo("indoor-signage"), "3%"),
  p("outdoor-signage", "Outdoor Signage", "signage-display", photo("outdoor-signage"), "4%"),
  p("custom-flags", "Custom Flags", "signage-display", photo("custom-flags"), "5%"),
  p("name-plates", "Name Plates", "signage-display", photo("name-plates"), "6%"),
  p("banners", "Banners", "signage-display", photo("banners"), "7%"),
  p("flags-print-stand", "Flags Print & Stand", "signage-display", photo("flags-print-stand"), "8%"),
  p("rollup-banners-backdrop-stand", "Rollup Banners & Backdrop stand", "signage-display", photo("rollup-banners-backdrop-stand"), "9%"),
  p("acrylic-display-stand", "Acrylic Display Stand", "signage-display", photo("acrylic-display-stand"), "11%"),
  p("table-nameplates", "Table Nameplates", "signage-display", photo("table-nameplates"), "12%"),
  p("office-nameplates", "Office Nameplates", "signage-display", photo("office-nameplates"), "13%"),
  p("dura-trance-box", "Dura-Trance Box", "signage-display", photo("dura-trance-box"), "14%"),
  p("led-neon-signage", "LED Neon Signage", "signage-display", photo("led-neon-signage"), "15%"),
  p("3d-letter-signage", "3D Letter Signage", "signage-display", photo("3d-letter-signage"), "16%"),
  p("led-screen", "LED Screen", "signage-display", photo("led-screen"), "17%"),
  p("magazines", "Magazines", "printing-stationery", photo("magazines"), "18%"),
  p("bookmarks", "Bookmarks", "printing-stationery", photo("bookmarks"), "19%"),
  p("postcards", "Postcards", "printing-stationery", photo("postcards"), "20%"),
  p("letterheads", "Letterheads", "printing-stationery", photo("letterheads"), "21%"),
  p("calendars", "Calendars", "printing-stationery", photo("calendars"), "22%"),
  p("presentation-folders", "Presentation Folders", "printing-stationery", photo("presentation-folders"), "23%"),
  p("catalogs", "Catalogs", "printing-stationery", photo("catalogs"), "24%"),
  p("booklets", "Booklets", "printing-stationery", photo("booklets"), "25%"),
  p("greeting-cards", "Greeting Cards", "printing-stationery", photo("greeting-cards"), "26%"),
  p("wedding-cards", "Wedding Cards", "printing-stationery", photo("wedding-cards"), "27%"),
  p("leaflets", "Leaflets", "printing-stationery", photo("leaflets"), "28%"),
  p("envelopes", "Envelopes", "printing-stationery", photo("envelopes"), "30%"),
  p("menu-book", "Menu Book", "printing-stationery", photo("menu-book"), "31%"),
  p("flyers", "Flyers", "printing-stationery", photo("flyers"), "32%"),
  p("business-cards", "Business Cards", "printing-stationery", photo("business-cards"), "33%"),
  p("coupons", "Coupons", "stickers-labels-cards", photo("coupons"), "34%"),
  p("gift-vouchers", "Gift Vouchers", "stickers-labels-cards", photo("gift-vouchers"), "35%"),
  p("nfc-cards", "NFC Cards", "stickers-labels-cards", photo("nfc-cards"), "36%"),
  p("raised-printing", "Raised Printing", "stickers-labels-cards", photo("raised-printing"), "37%"),
  p("pvc-cards", "PVC Cards", "stickers-labels-cards", photo("pvc-cards"), "38%"),
  p("door-hangers", "Door Hangers", "stickers-labels-cards", photo("door-hangers"), "39%"),
  p("hang-tags", "Hang Tags", "stickers-labels-cards", photo("hang-tags"), "40%"),
  p("product-labels", "Product Labels", "stickers-labels-cards", photo("product-labels"), "41%"),
  p("stickers", "Stickers", "stickers-labels-cards", photo("stickers"), "42%"),
  p("magnetic-stickers", "Magnetic Stickers", "stickers-labels-cards", photo("magnetic-stickers"), "43%"),
  p("print-cut-stickers", "Print & Cut Stickers", "stickers-labels-cards", photo("print-cut-stickers"), "44%"),
  p("one-way-vision-sticker", "One way vision Sticker", "stickers-labels-cards", photo("one-way-vision-sticker"), "45%"),
  p("window-black-film", "Window black film", "stickers-labels-cards", photo("window-black-film"), "46%"),
  p("vinyl-stickers", "Vinyl stickers", "stickers-labels-cards", photo("vinyl-stickers"), "47%"),
  p("frosted-sticker", "Frosted Sticker", "stickers-labels-cards", photo("frosted-sticker"), "48%"),
  p("print-and-die-cut-stickers", "Print and Die cut stickers", "stickers-labels-cards", photo("print-and-die-cut-stickers"), "50%"),
  p("safety-coveralls", "Safety Coveralls", "apparel-embroidery", photo("safety-coveralls"), "51%"),
  p("safety-helmets", "Safety Helmets", "apparel-embroidery", photo("safety-helmets"), "52%"),
  p("safety-jackets", "Safety Jackets", "apparel-embroidery", photo("safety-jackets"), "53%"),
  p("cap-printing", "Cap Printing", "apparel-embroidery", photo("cap-printing"), "54%"),
  p("apron-printing", "Apron Printing", "apparel-embroidery", photo("apron-printing"), "55%"),
  p("hoodie-printing", "Hoodie Printing", "apparel-embroidery", photo("hoodie-printing"), "56%"),
  p("t-shirt-printing", "T-Shirt Printing", "apparel-embroidery", photo("t-shirt-printing"), "57%"),
  p("sports-shorts", "Sports Shorts", "apparel-embroidery", photo("sports-shorts"), "58%"),
  p("long-sleeve-sportswear", "Long Sleeve Sportswear", "apparel-embroidery", photo("long-sleeve-sportswear"), "59%"),
  p("sports-jerseys", "Sports Jerseys", "apparel-embroidery", photo("sports-jerseys"), "60%"),
  p("tracksuit-jackets", "Tracksuit Jackets", "apparel-embroidery", photo("tracksuit-jackets"), "61%"),
  p("fashion-embroidery", "Fashion Embroidery", "apparel-embroidery", photo("fashion-embroidery"), "62%"),
  p("abaya-embroidery", "Abaya Embroidery", "apparel-embroidery", photo("abaya-embroidery"), "63%"),
  p("embroidery-caps", "Embroidery Caps", "apparel-embroidery", photo("embroidery-caps"), "64%"),
  p("embroidery-hoodies", "Embroidery Hoodies", "apparel-embroidery", photo("embroidery-hoodies"), "65%"),
  p("embroidery-shirts", "Embroidery Shirts", "apparel-embroidery", photo("embroidery-shirts"), "66%"),
  p("vehicle-graphics", "Vehicle Graphics", "branding-packaging", photo("vehicle-graphics"), "67%"),
  p("wall-branding", "Wall Branding", "branding-packaging", photo("wall-branding"), "68%"),
  p("canvas-photo-frames", "Canvas & Photo Frames", "branding-packaging", photo("canvas-photo-frames"), "70%"),
  p("stamps", "Stamps", "branding-packaging", photo("stamps"), "71%"),
  p("custom-boxes", "Custom Boxes", "branding-packaging", photo("custom-boxes"), "72%"),
  p("paper-bags", "Paper Bags", "branding-packaging", photo("paper-bags"), "73%"),
  p("shopping-bags", "Shopping Bags", "branding-packaging", photo("shopping-bags"), "74%"),
  p("packaging-boxes", "Packaging Boxes", "branding-packaging", photo("packaging-boxes"), "75%"),
  p("pillow-covers", "Pillow Covers", "branding-packaging", photo("pillow-covers"), "76%"),
  p("table-runners", "Table Runners", "branding-packaging", photo("table-runners"), "77%"),
  p("table-cloths", "Table Cloths", "branding-packaging", photo("table-cloths"), "78%"),
  p("custom-patches", "Custom Patches", "branding-packaging", photo("custom-patches"), "79%"),
  p("embroidery-towels", "Embroidery Towels", "branding-packaging", photo("embroidery-towels"), "80%"),
  p("custom-embroidery-patches", "Custom Embroidery Patches", "branding-packaging", photo("custom-embroidery-patches"), "81%"),
  p("custom-ribbons", "Custom Ribbons", "branding-packaging", photo("custom-ribbons"), "82%"),
  p("awards-and-trophies", "Awards and Trophies", "corporate-gifts-engraving", photo("awards-and-trophies"), "99%"),
  p("puzzle-printing", "Puzzle Printing", "corporate-gifts-engraving", photo("puzzle-printing"), "83%"),
  p("notebook-printing", "Notebook Printing", "corporate-gifts-engraving", photo("notebook-printing"), "84%"),
  p("journals", "Journals", "corporate-gifts-engraving", photo("journals"), "85%"),
  p("mug-printing", "Mug Printing", "corporate-gifts-engraving", photo("mug-printing"), "86%"),
  p("name-badges", "Name Badges", "corporate-gifts-engraving", photo("name-badges"), "87%"),
  p("corporate-gift-kits", "Corporate Gift Kits", "corporate-gifts-engraving", photo("corporate-gift-kits"), "89%"),
  p("custom-usb-drives", "Custom USB Drives", "corporate-gifts-engraving", photo("custom-usb-drives"), "90%"),
  p("lanyards", "Lanyards", "corporate-gifts-engraving", photo("lanyards"), "91%"),
  p("key-chains", "Key Chains", "corporate-gifts-engraving", photo("key-chains"), "92%"),
  p("ceramic-printing", "Ceramic Printing", "corporate-gifts-engraving", photo("ceramic-printing"), "93%"),
  p("uv-bottle-printing", "UV Bottle Printing", "corporate-gifts-engraving", photo("uv-bottle-printing"), "94%"),
  p("customized-mug", "Customized Mug", "corporate-gifts-engraving", photo("customized-mug"), "95%"),
  p("wooden-engraving", "Wooden Engraving", "corporate-gifts-engraving", photo("wooden-engraving"), "96%"),
  p("pen-engraving", "Pen Engraving", "corporate-gifts-engraving", photo("pen-engraving"), "97%"),
  p("engraving-plates", "Engraving Plates", "corporate-gifts-engraving", photo("engraving-plates"), "98%"),
];

/** Products shown in the Popular picks strip, by id. */
export const popularPickIds = ["business-cards", "flyers", "stickers", "banners", "3d-signage", "vehicle-graphics", "custom-boxes", "t-shirt-printing"];

/** Section photos. */
export const sitePhotos = {
  exhibitionStand: photo("exhibition"),
  indoorSignage: photo("indoor"),
};

export const categoryById = (id: string) => categories.find((c) => c.id === id)!;
export const productById = (id: string) => products.find((item) => item.id === id)!;
export const productsIn = (categoryId: string) => products.filter((item) => item.categoryId === categoryId);
