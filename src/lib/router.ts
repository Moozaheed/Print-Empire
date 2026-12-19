import { useSyncExternalStore } from "react";

/**
 * Small History API router with real URLs, so every page can be pre-rendered and indexed.
 *
 *   /                      → homepage (an optional #section is scrolled into view)
 *   /products              → all products
 *   /products/<category>   → one category
 *   /product/<id>          → product details page
 *   /contact               → About & Contact page
 *
 * Old hash links (#/product/<id>, #/contact, #/all-products/<category>) are redirected
 * to the new URLs by `redirectLegacyHash()` so shared links keep working.
 */
export type Route =
  | { page: "home"; section?: string }
  | { page: "product"; id: string }
  | { page: "all-products"; category?: string }
  | { page: "contact" }
  | { page: "not-found" };

/** Parse a location (path, query and hash) into a route. */
export function parseLocation(location: string): Route {
  const url = new URL(location, "https://printempire.ae");
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const product = /^\/product\/([\w-]+)$/.exec(path);
  if (product) return { page: "product", id: product[1] };
  if (path === "/products") {
    return { page: "all-products", category: url.searchParams.get("category") ?? undefined };
  }
  const category = /^\/products\/([\w-]+)$/.exec(path);
  if (category) return { page: "all-products", category: category[1] };
  if (path === "/contact" || path === "/about") return { page: "contact" };
  if (path === "/" || path === "/index.html") {
    const section = url.hash.replace(/^#/, "");
    return section ? { page: "home", section } : { page: "home" };
  }
  return { page: "not-found" };
}

/** Convert an old hash URL (#/product/x) to the new path, or null when it is not a legacy route. */
export function legacyHashToPath(hash: string): string | null {
  if (!hash.startsWith("#/")) return null;
  const product = /^#\/product\/([\w-]+)/.exec(hash);
  if (product) return `/product/${product[1]}`;
  const all = /^#\/all-products(?:\/([\w-]+))?(?:\?([^#]*))?\/?$/.exec(hash);
  if (all) {
    const category = all[1] ?? (all[2] ? new URLSearchParams(all[2]).get("category") : null);
    return category && category !== "all" ? `/products/${category}` : "/products";
  }
  if (/^#\/(contact|about)\/?$/.test(hash)) return "/contact";
  return null;
}

/** Run once on startup: send visitors on an old hash URL to the matching real URL. */
export function redirectLegacyHash() {
  const path = legacyHashToPath(window.location.hash);
  if (!path) return;
  window.history.replaceState(null, "", path);
  window.dispatchEvent(new Event("pe:navigate"));
}

// --- location store ---------------------------------------------------------------------

let serverLocation = "/";
/** Used while pre-rendering, where there is no window. */
export const setServerLocation = (location: string) => { serverLocation = location; };

const NAVIGATE_EVENT = "pe:navigate";

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  window.addEventListener(NAVIGATE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(NAVIGATE_EVENT, onChange);
  };
};

const currentLocation = () => window.location.pathname + window.location.search + window.location.hash;

/** Current path, query and hash. Re-renders on navigation, including back/forward. */
export const useLocation = () => useSyncExternalStore(subscribe, currentLocation, () => serverLocation);

/** Go to a URL without reloading the page. */
export function navigate(url: string) {
  if (url === currentLocation()) return;
  window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}

/**
 * Turn clicks on ordinary same-site links into in-page navigation.
 * Hash-only links on the current page, new-tab clicks and downloads keep their default behaviour.
 */
export function installLinkNavigation() {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;
    event.preventDefault();
    navigate(url.pathname + url.search + url.hash);
  });
}

// --- link helpers -----------------------------------------------------------------------

export const productHref = (id: string) => `/product/${id}`;

export const CONTACT_HREF = "/contact";

export const ALL_PRODUCTS_HREF = "/products";

export const allProductsHref = (category?: string) =>
  category && category !== "all" ? `/products/${category}` : ALL_PRODUCTS_HREF;

/** True on any page other than the homepage. */
export const isProductRoute = () => parseLocation(currentLocation()).page !== "home";

/** Open a product page. */
export function goToProduct(id: string) {
  navigate(productHref(id));
}

/** Open a category (or all products). */
export function goToProducts(category?: string) {
  navigate(allProductsHref(category));
}

/** Return to the homepage, optionally to a section such as "all-products". */
export function goHome(section?: string) {
  navigate(section ? `/#${section}` : "/");
}
