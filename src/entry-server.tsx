import { renderToString } from "react-dom/server";
import App from "./App";
import { faqs } from "./components/FaqStack";
import { parseLocation, setServerLocation } from "./lib/router";
import { canonicalUrl, imageUrl, indexableRoutes, seoFor, type Seo } from "./seo";

export { canonicalUrl, imageUrl, indexableRoutes, seoFor };

/** HTML for one URL, plus the head data for it. Used by scripts/prerender.mjs at build time. */
export function render(url: string): { html: string; seo: Seo } {
  setServerLocation(url);
  const html = renderToString(<App />);
  return { html, seo: seoFor(parseLocation(url), faqs) };
}
