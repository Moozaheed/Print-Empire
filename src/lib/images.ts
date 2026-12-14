// Optimised, responsive product photos.
// Each photo exists in two WebP widths (see src/assets/img). Originals live in /design-source.
// To replace a photo: export new <key>-480.webp and <key>-960.webp files with the same key.

const files = import.meta.glob("../assets/img/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

type Variant = { width: number; url: string };
const byKey = new Map<string, Variant[]>();
for (const [path, url] of Object.entries(files)) {
  const match = /\/([^/]+)-(\d+)\.webp$/.exec(path);
  if (!match) continue;
  const [, key, width] = match;
  byKey.set(key, [...(byKey.get(key) ?? []), { width: Number(width), url }].sort((a, b) => a.width - b.width));
}

const srcSets = new Map<string, string>();

/** URL of the largest variant; its srcset is looked up automatically by <Photo>. */
export function photo(key: string): string {
  const variants = byKey.get(key);
  if (!variants) throw new Error(`Missing photo: ${key}`);
  const largest = variants[variants.length - 1].url;
  srcSets.set(largest, variants.map((v) => `${v.url} ${v.width}w`).join(", "));
  return largest;
}

export const srcSetFor = (url: string) => srcSets.get(url);

export { default as fallbackPhoto } from "../assets/img/showcase-fallback.webp";
