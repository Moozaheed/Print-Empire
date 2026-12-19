import { CONTACT } from "./config";
import { categories, categoryById, products } from "./data/catalog";
import { getProductDetails } from "./data/productDetails";
import type { Route } from "./lib/router";

/** Public address of the site. Used for canonical URLs, the sitemap and structured data. */
export const SITE_URL = "https://printempire.ae";
export const SITE_NAME = "Print Empire";
/** Share image used when a page has no photo of its own (1200x630). */
export const DEFAULT_OG_IMAGE = "/og-image.jpg";

export type Seo = {
  title: string;
  description: string;
  /** Path of this page, e.g. "/product/banners". */
  path: string;
  /** Absolute or root-relative share image. */
  image?: string;
  noindex?: boolean;
  jsonLd: object[];
};

const absolute = (path: string) => (path.startsWith("http") ? path : SITE_URL + path);

/** Trim to a length without cutting a word in half. */
function clip(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "") + "…";
}

const firstSentence = (text: string) => text.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? text;

const OPENING_DAYS: Record<string, string[]> = {
  "Monday – Saturday": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

function to24h(value: string) {
  const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(value);
  if (!m) return undefined;
  let hour = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") hour += 12;
  return `${String(hour).padStart(2, "0")}:${m[2]}`;
}

/** Local business details, built from the visible contact settings (src/config.ts). */
function businessSchema() {
  const hours = CONTACT.hours
    .filter((h) => OPENING_DAYS[h.days] && h.time.includes("–"))
    .map((h) => {
      const [opens, closes] = h.time.split("–").map((t) => to24h(t.trim()));
      return { "@type": "OpeningHoursSpecification", dayOfWeek: OPENING_DAYS[h.days], opens, closes };
    });
  const social = [CONTACT.instagramUrl, CONTACT.facebookUrl].filter((url) => new URL(url).pathname.length > 1);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/favicon.svg`,
    image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
    description: "Printing, signage, branding, packaging, apparel and corporate gifts in Dubai, UAE.",
    telephone: CONTACT.phone,
    email: CONTACT.email,
    address: { "@type": "PostalAddress", streetAddress: "Naif", addressLocality: "Deira, Dubai", addressCountry: "AE" },
    areaServed: [{ "@type": "Country", name: "United Arab Emirates" }],
    openingHoursSpecification: hours,
    ...(social.length ? { sameAs: social } : {}),
  };
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
};

function breadcrumb(items: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absolute(path),
    })),
  };
}

/** Everything a page needs in its <head>: title, description, canonical path, share image and structured data. */
export function seoFor(route: Route, homeFaqs: string[][] = []): Seo {
  switch (route.page) {
    case "product": {
      const details = getProductDetails(route.id);
      if (!details) return { ...notFound(), path: `/product/${route.id}` };
      const path = `/product/${route.id}`;
      const category = categoryById(details.product.categoryId);
      const description = clip(`${details.title} in Dubai, UAE. ${firstSentence(details.description)} Quote on WhatsApp.`, 158);
      return {
        title: clip(`${details.title} in Dubai | ${SITE_NAME}`, 62),
        description,
        path,
        image: details.product.image,
        jsonLd: [
          businessSchema(),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: details.title,
            description: clip(details.description, 300),
            serviceType: details.title,
            category: category.label,
            image: details.product.image,
            areaServed: { "@type": "City", name: "Dubai" },
            provider: { "@id": `${SITE_URL}/#business` },
            url: absolute(path),
          },
          breadcrumb([["Home", "/"], ["All Products", "/products"], [category.label, `/products/${category.id}`], [details.navName, path]]),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: details.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ],
      };
    }
    case "all-products": {
      const category = route.category ? categories.find((c) => c.id === route.category) : undefined;
      if (route.category && !category) return { ...notFound(), path: `/products/${route.category}` };
      const path = category ? `/products/${category.id}` : "/products";
      const inCategory = category ? products.filter((p) => p.categoryId === category.id) : products;
      const names = inCategory.slice(0, 5).map((p) => p.name).join(", ");
      return {
        title: category ? `${category.label} in Dubai | ${SITE_NAME}` : `All Printing & Branding Products in Dubai | ${SITE_NAME}`,
        description: category
          ? clip(`${category.label} in Dubai, UAE: ${names} and more. ${category.description} Quote on WhatsApp.`, 158)
          : clip(`Browse ${products.length} printing, signage, packaging, apparel and corporate gift products made in Dubai, UAE. Quote on WhatsApp.`, 158),
        path,
        image: category?.image,
        jsonLd: [
          businessSchema(),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: category ? `${category.label} in Dubai` : "All products",
            url: absolute(path),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: inCategory.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: absolute(`/product/${p.id}`) })),
            },
          },
          breadcrumb(category ? [["Home", "/"], ["All Products", "/products"], [category.label, path]] : [["Home", "/"], ["All Products", "/products"]]),
        ],
      };
    }
    case "contact":
      return {
        title: `Contact Print Empire | Printing & Branding in Dubai`,
        description: clip(`Visit or message Print Empire at ${CONTACT.address}. Call or WhatsApp ${CONTACT.phoneDisplay} for printing, signage and branding quotes.`, 158),
        path: "/contact",
        jsonLd: [businessSchema(), breadcrumb([["Home", "/"], ["Contact", "/contact"]])],
      };
    case "not-found":
      return notFound();
    default:
      return {
        title: `${SITE_NAME} | Printing, Signage & Branding in Dubai, UAE`,
        description: "Print Empire designs and produces printing, signage, branding, corporate gifts, packaging and apparel in Dubai. Get a quote on WhatsApp.",
        path: "/",
        jsonLd: [
          businessSchema(),
          websiteSchema,
          ...(homeFaqs.length
            ? [{
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: homeFaqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
              }]
            : []),
        ],
      };
  }
}

function notFound(): Seo {
  return {
    title: `Page not found | ${SITE_NAME}`,
    description: "This page could not be found. Browse Print Empire products or message us on WhatsApp.",
    path: "/404",
    noindex: true,
    jsonLd: [],
  };
}

export const canonicalUrl = (path: string) => (path === "/" ? `${SITE_URL}/` : SITE_URL + path);
export const imageUrl = (image?: string) => absolute(image ?? DEFAULT_OG_IMAGE);

/** Every page that should be pre-rendered and listed in the sitemap. */
export function indexableRoutes(): Route[] {
  return [
    { page: "home" },
    { page: "all-products" },
    ...categories.map((c): Route => ({ page: "all-products", category: c.id })),
    ...products.filter((p) => getProductDetails(p.id)).map((p): Route => ({ page: "product", id: p.id })),
    { page: "contact" },
  ];
}

export const routePath = (route: Route) => seoFor(route).path;
