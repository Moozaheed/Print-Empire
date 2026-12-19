import { useSyncExternalStore } from "react";

/**
 * Tiny hash router. Hash routes work on any static host (Vercel, Netlify, cPanel)
 * and keep the homepage's section anchors (#printing, #all-products…) working.
 *
 *   #/product/<id>   → product details page
 *   #/contact        → About & Contact page
 *   anything else    → homepage (an optional #section is scrolled into view)
 */
export type Route =
  | { page: "home"; section?: string }
  | { page: "product"; id: string }
  | { page: "all-products"; category?: string }
  | { page: "contact" };

export function parseHash(hash: string): Route {
  const match = /^#\/product\/([\w-]+)/.exec(hash);
  if (match) return { page: "product", id: match[1] };
  const allMatch = /^#\/all-products(?:\/([\w-]+))?(?:\?([^#]*))?\/?$/.exec(hash);
  if (allMatch) {
    const queryCat = allMatch[2] ? new URLSearchParams(allMatch[2]).get("category") ?? undefined : undefined;
    return { page: "all-products", category: allMatch[1] ?? queryCat };
  }
  if (/^#\/(contact|about)\/?$/.test(hash)) return { page: "contact" };
  if (typeof window !== "undefined") {
    const searchCat = new URLSearchParams(window.location.search).get("category");
    if (searchCat || /^\/products\/?$/.test(window.location.pathname)) {
      return { page: "all-products", category: searchCat ?? undefined };
    }
  }
  const section = hash.replace(/^#/, "");
  return section && !section.startsWith("/") ? { page: "home", section } : { page: "home" };
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
};

/** Current hash. Re-renders on hash changes, including back/forward. */
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash, () => "");

export const productHref = (id: string) => `#/product/${id}`;

export const CONTACT_HREF = "#/contact";

export const ALL_PRODUCTS_HREF = "#/all-products";

export const allProductsHref = (category?: string) =>
  category && category !== "all" ? `#/all-products/${category}` : ALL_PRODUCTS_HREF;

/** True on any page other than the homepage. */
export const isProductRoute = () => parseHash(window.location.hash).page !== "home";

/** Open a product page. */
export function goToProduct(id: string) {
  window.location.hash = productHref(id);
}

/** Return to the homepage, optionally to a section such as "all-products". */
export function goHome(section?: string) {
  window.location.hash = section ? `#${section}` : "#";
}
