/**
 * Reusable GTM dataLayer event helper (GA4 & Google Ads conversion-ready).
 * Never pushes personally identifiable information (name, email, phone, form message).
 */

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export type AnalyticsEventName =
  | "page_view"
  | "whatsapp_click"
  | "quote_click"
  | "contact_click"
  | "form_submit"
  | "product_click"
  | "product_view"
  | "email_click"
  | "phone_click";

const BLOCKED_PII_KEYS = new Set([
  "name",
  "email",
  "phone",
  "details",
  "message",
  "company",
  "address",
]);

let lastPageViewPath = "";
let lastProductViewId = "";

function sanitize(params: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (BLOCKED_PII_KEYS.has(key.toLowerCase())) continue;
    clean[key] = value;
  }
  return clean;
}

export function trackEvent(
  event: AnalyticsEventName,
  params: Record<string, unknown> = {},
) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    ...sanitize(params),
  });
}

export function trackPageView(pagePath: string, pageTitle: string, pageType: string) {
  if (pagePath === lastPageViewPath) return;
  lastPageViewPath = pagePath;
  if (pageType !== "product") lastProductViewId = "";
  trackEvent("page_view", {
    page_path: pagePath,
    page_title: pageTitle,
    page_location: typeof window !== "undefined" ? window.location.href : pagePath,
    page_type: pageType,
  });
}

export function trackProductView(productId: string, productName: string, categoryId: string) {
  if (productId === lastProductViewId) return;
  lastProductViewId = productId;
  trackEvent("product_view", {
    product_id: productId,
    product_name: productName,
    category_id: categoryId,
    conversion_type: "secondary_engagement",
  });
}
