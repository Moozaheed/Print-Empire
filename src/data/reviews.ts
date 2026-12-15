// Customer reviews shown in the "Review" dropdown on each Product Details page.
//
// This list is intentionally empty: only add reviews that real customers actually
// gave (with their permission), for example copied from your Google Business Profile.
// Until a product has reviews, its page shows a short "no reviews yet" note with a
// link that lets customers send feedback.
//
// Example entry (key = product id from src/data/catalog.ts):
//   "business-cards": [
//     { name: "Customer name", company: "Company (optional)", rating: 5, date: "2026-11", text: "What they said." },
//   ],

export type Review = {
  name: string;
  company?: string;
  /** 1 to 5 */
  rating: number;
  /** Shown as written, e.g. "Nov 2026". */
  date?: string;
  text: string;
};

export const reviewsByProduct: Record<string, Review[]> = {};

export function reviewsFor(productId: string): Review[] {
  return reviewsByProduct[productId] ?? [];
}
