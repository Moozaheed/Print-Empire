import { createContext, useContext, type MouseEvent } from "react";

export type QuoteIntent = "quote" | "artwork" | "bulk";

export type QuoteRequest = { product?: string; intent?: QuoteIntent; details?: string; quantity?: string };

export type SiteActions = {
  /** Open the quote form, optionally pre-filled with a product or request type. */
  openQuote: (request?: QuoteRequest) => void;
  openSearch: () => void;
  /** Filter All Products (by category and/or search text) and scroll to it. */
  showProducts: (options: { category?: string; query?: string }) => void;
};

export const SiteActionsContext = createContext<SiteActions | null>(null);

export function useSiteActions() {
  const actions = useContext(SiteActionsContext);
  if (!actions) throw new Error("useSiteActions must be used inside SiteActionsContext");
  return actions;
}

/**
 * Click handler for links that open the quote form. The link keeps href="#quote"
 * so it still works (scrolls to the quote section) if scripts fail or it's opened in a new tab.
 */
export function quoteClick(openQuote: SiteActions["openQuote"], request?: QuoteRequest) {
  return (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
    event.preventDefault();
    openQuote(request);
  };
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}
