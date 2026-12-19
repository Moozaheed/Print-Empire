import { faqs } from "../components/FaqStack";
import { canonicalUrl, imageUrl, seoFor } from "../seo";
import type { Route } from "./router";

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Update the title, description, canonical link, share tags and structured data after in-page navigation. */
export function applySeo(route: Route) {
  const seo = seoFor(route, faqs);
  document.title = seo.title;
  setMeta("name", "description", seo.description);
  setMeta("name", "robots", seo.noindex ? "noindex, follow" : "index, follow, max-image-preview:large");
  setMeta("property", "og:title", seo.title);
  setMeta("property", "og:description", seo.description);
  setMeta("property", "og:url", canonicalUrl(seo.path));
  setMeta("property", "og:image", imageUrl(seo.image));
  setMeta("name", "twitter:title", seo.title);
  setMeta("name", "twitter:description", seo.description);
  setMeta("name", "twitter:image", imageUrl(seo.image));

  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = canonicalUrl(seo.path);

  document.head.querySelectorAll("script[data-seo-ld]").forEach((node) => node.remove());
  for (const data of seo.jsonLd) {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.seoLd = "";
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }
}
