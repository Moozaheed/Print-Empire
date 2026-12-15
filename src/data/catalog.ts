import { photo } from "../lib/images";
// Single source of truth for categories and every individual product.
// Add, remove or reorder products here; the hero slideshow, category cards,
// Popular picks and All Products sections all update automatically.
//
// Photos are Print Empire's own product images (from the "Items" Drive folder),
// stored as optimised WebP in src/assets/img (see src/lib/images.ts).
// `position` is only used for the fallback crop if a photo fails to load.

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
  { id: "printing", description: "Crisp, full-colour print for cards, flyers, brochures and stickers.", label: "Printing", headline: "Print that builds", accent: "your empire", image: photo("business-cards"), position: "11%" },
  { id: "signage", description: "Neon, 3D and illuminated signs that make your business stand out.", label: "Signage", headline: "Signs people", accent: "can't miss", image: photo("cat-signage"), position: "43%" },
  { id: "branding", description: "Vehicle, wall and window graphics that carry your brand everywhere.", label: "Branding", headline: "Brands that move", accent: "with you", image: photo("vehicle-graphics"), position: "51%" },
  { id: "gifts", description: "Branded gift kits, drinkware and engraving your clients will keep.", label: "Corporate Gifts", headline: "Gifts they", accent: "will keep", image: photo("gift-kits"), position: "73%" },
  { id: "packaging", description: "Custom boxes, bags and labels that turn every unboxing into a moment.", label: "Packaging", headline: "Packaging worth", accent: "keeping", image: photo("cat-packaging"), position: "88%" },
  { id: "apparel", description: "Branded tees, caps and uniforms that put your team on show.", label: "Apparel", headline: "Wear your brand", accent: "proudly", image: photo("cat-apparel"), position: "96%" },
];

const p = (id: string, name: string, categoryId: string, image: string, position: string): Product => ({
  id,
  name,
  categoryId,
  image,
  position,
});

export const products: Product[] = [
  p("business-cards", "Business cards", "printing", photo("business-cards"), "4%"),
  p("flyers", "Flyers", "printing", photo("flyers"), "9%"),
  p("brochures", "Brochures", "printing", photo("brochures"), "14%"),
  p("catalogues", "Catalogues", "printing", photo("catalogues"), "19%"),
  p("stationery", "Stationery", "printing", photo("stationery"), "24%"),
  p("stickers", "Stickers", "printing", photo("stickers"), "29%"),
  p("banners", "Banners", "signage", photo("banners"), "36%"),
  p("3d-signs", "3D signs", "signage", photo("3d-signs"), "41%"),
  p("neon-signs", "Neon signs", "signage", photo("neon-signs"), "45%"),
  p("light-boxes", "Light boxes", "signage", photo("light-boxes"), "49%"),
  p("vehicle-graphics", "Vehicle graphics", "branding", photo("vehicle-graphics"), "53%"),
  p("wall-graphics", "Wall graphics", "branding", photo("wall-graphics"), "57%"),
  p("window-graphics", "Window graphics", "branding", photo("window-graphics"), "61%"),
  p("gift-kits", "Gift kits", "gifts", photo("gift-kits"), "67%"),
  p("drinkware", "Drinkware", "gifts", photo("drinkware"), "71%"),
  p("engraving", "Engraving", "gifts", photo("engraving"), "75%"),
  p("custom-boxes", "Custom boxes", "packaging", photo("custom-boxes"), "82%"),
  p("bags", "Bags", "packaging", photo("bags"), "86%"),
  p("labels", "Labels", "packaging", photo("labels"), "90%"),
  p("t-shirts", "T-shirts", "apparel", photo("t-shirts"), "93%"),
  p("caps", "Caps", "apparel", photo("caps"), "96%"),
  p("uniforms", "Uniforms", "apparel", photo("uniforms"), "99%"),
];

/** Products shown in the Popular picks strip, by id. */
export const popularPickIds = ["business-cards", "flyers", "stickers", "banners", "3d-signs", "vehicle-graphics", "custom-boxes", "t-shirts"];

/** Section photos. */
export const sitePhotos = {
  exhibitionStand: photo("exhibition"), // Built to get you noticed: branded exhibition stand
  indoorSignage: photo("indoor"),
};

export const categoryById = (id: string) => categories.find((c) => c.id === id)!;
export const productById = (id: string) => products.find((item) => item.id === id)!;
export const productsIn = (categoryId: string) => products.filter((item) => item.categoryId === categoryId);
