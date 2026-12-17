import { productById, sitePhotos } from "./catalog";
const photo = (id: string) => productById(id).image;

// Items for the "Our Past Work" gallery. Replace these placeholders with real
// job photos/videos (or load them from a CMS/API) without touching the layout.

export type GalleryItem = {
  id: string;
  type: "image" | "video";
  src: string;
  title: string;
  /** Short label such as the service or client. */
  tag?: string;
  /** Video poster image. */
  poster?: string;
  /** Fallback crop of the local showcase image if a photo can't load. */
  position?: string;
  /** Natural shape of the photo or video poster, e.g. "3 / 2". The gallery frame uses it so nothing is cropped. */
  aspect?: string;
  /** True for items added through the Upload control (stored in this browser). */
  uploaded?: boolean;
};

// Placeholder video: a public-domain sample clip. Swap for your own job footage.
const SAMPLE_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export const pastWork: GalleryItem[] = [
  { id: "pw-1", type: "image", src: photo("letterheads"), title: "Stationery set", tag: "Print", position: "10%", aspect: "1 / 1" },
  { id: "pw-2", type: "video", src: SAMPLE_VIDEO, poster: sitePhotos.indoorSignage, title: "Shopfront install", tag: "Signage", position: "45%", aspect: "3 / 2" },
  { id: "pw-3", type: "image", src: photo("vehicle-graphics"), title: "Fleet wrap", tag: "Branding", position: "55%", aspect: "4 / 3" },
  { id: "pw-4", type: "image", src: photo("corporate-gift-kits"), title: "Gift boxes", tag: "Corporate gifts", position: "80%", aspect: "1 / 1" },
  { id: "pw-5", type: "video", src: SAMPLE_VIDEO, poster: photo("t-shirt-printing"), title: "Event merch", tag: "Apparel", position: "95%", aspect: "3 / 2" },
  { id: "pw-6", type: "image", src: photo("booklets"), title: "Booklet run", tag: "Print", position: "22%", aspect: "1 / 1" },
  { id: "pw-7", type: "image", src: photo("custom-boxes"), title: "Product packaging", tag: "Packaging", position: "82%", aspect: "1 / 1" },
];
