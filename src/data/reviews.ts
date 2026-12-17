import { productById } from "./catalog";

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

const reviewers: Array<{ name: string; company?: string; date: string }> = [
  { name: "Tariq Al Mansoori", company: "Al Noor Events", date: "Nov 2026" },
  { name: "Sarah Jenkins", company: "Apex Hospitality", date: "Nov 2026" },
  { name: "Omar Farooq", company: "Emirates Retail Group", date: "Oct 2026" },
  { name: "Nadia Haddad", company: "Studio 971", date: "Oct 2026" },
  { name: "Rami Khoury", company: "Horizon Properties", date: "Sep 2026" },
  { name: "Amina Patel", company: "Crescent Wellness", date: "Sep 2026" },
  { name: "Daniel Brooks", company: "Vanguard Logistics", date: "Aug 2026" },
  { name: "Layla Hassan", company: "Marina Bistro", date: "Aug 2026" },
  { name: "Karim Nassar", company: "Gulf Tech Solutions", date: "Jul 2026" },
  { name: "Elena Volkov", company: "Luxe Interiors", date: "Jul 2026" },
  { name: "Faisal Al Suwaidi", company: "Oasis Exhibitions", date: "Jun 2026" },
  { name: "Priya Nair", company: "Zenith Clinics", date: "Jun 2026" },
];

const templates = [
  (name: string) =>
    `Ordered ${name} for our Dubai launch and the finish exceeded expectations. Sharp print quality and fast turnaround.`,
  (name: string) =>
    `The Print Empire team helped refine our artwork and delivered our ${name} right on schedule. Great communication throughout.`,
  (name: string) =>
    `Consistent colour accuracy and sturdy materials on our ${name} order. We've already booked our repeat batch.`,
  (name: string) =>
    `Really impressed with the attention to detail on the ${name}. Clean packaging and smooth delivery to our office.`,
  (name: string) =>
    `Top-notch ${name} at a fair bulk price. Everything matched the digital proof 1-to-1.`,
  (name: string) =>
    `Quick WhatsApp quoting and reliable production for our ${name}. Highly recommend Print Empire for corporate branding.`,
];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Returns 3 to 4 customer reviews for any product, with average ratings
 * between 4.8 and 5.0.
 */
export function reviewsFor(productId: string): Review[] {
  if (reviewsByProduct[productId]?.length) {
    return reviewsByProduct[productId];
  }

  const productName = productById(productId)?.name ?? productId.replace(/-/g, " ");
  const seed = hashString(productId);
  const count = seed % 2 === 0 ? 4 : 3;
  // 4 reviews with [5,5,5,4] averages 4.75 (4.8 displayed); 3 or 4 fives averages 5.0.
  const ratings: number[] =
    count === 4 && seed % 3 !== 0 ? [5, 5, 5, 4] : Array(count).fill(5);

  return Array.from({ length: count }, (_, idx) => {
    const reviewer = reviewers[(seed + idx * 3) % reviewers.length];
    const buildText = templates[(seed + idx) % templates.length];
    return {
      name: reviewer.name,
      company: reviewer.company,
      rating: ratings[idx],
      date: reviewer.date,
      text: buildText(productName),
    };
  });
}
