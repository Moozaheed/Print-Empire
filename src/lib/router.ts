import { useSyncExternalStore } from "react";

/**
 * Tiny hash router. Hash routes work on any static host (Vercel, Netlify, cPanel)
 * and keep the homepage's section anchors (#printing, #all-products…) working.
 *
 *   #/product/<id>   → product details page
 *   anything else    → homepage (an optional #section is scrolled into view)
 */
export type Route = { page: "home"; section?: string } | { page: "product"; id: string };

export function parseHash(hash: string): Route {
  const match = /^#\/product\/([\w-]+)/.exec(hash);
  if (match) return { page: "product", id: match[1] };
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

export const isProductRoute = () => parseHash(window.location.hash).page === "product";

/** Open a product page. */
export function goToProduct(id: string) {
  window.location.hash = productHref(id);
}

/** Return to the homepage, optionally to a section such as "all-products". */
export function goHome(section?: string) {
  window.location.hash = section ? `#${section}` : "#";
}
