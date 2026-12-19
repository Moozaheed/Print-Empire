// Pre-renders every page to static HTML so search engines (and visitors on slow phones)
// get real content without running JavaScript. Run by `npm run build` after the client
// and server bundles are built.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const server = await import(pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href);
const template = await readFile(path.join(dist, "index.html"), "utf8");

const escapeAttr = (value) => String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const escapeText = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;");

function headFor(seo) {
  const url = server.canonicalUrl(seo.path);
  const image = server.imageUrl(seo.image);
  const tags = [
    `<title>${escapeText(seo.title)}</title>`,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`,
    `<meta name="robots" content="${seo.noindex ? "noindex, follow" : "index, follow, max-image-preview:large"}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Print Empire" />`,
    `<meta property="og:locale" content="en_AE" />`,
    `<meta property="og:title" content="${escapeAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(seo.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...seo.jsonLd.map((data) => `<script type="application/ld+json" data-seo-ld>${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`),
  ];
  return tags.join("\n    ");
}

function page(url) {
  const { html, seo } = server.render(url);
  const withHead = template
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta name="description"[^>]*>\s*/, "")
    .replace(/<meta property="og:[^>]*>\s*/g, "")
    .replace("</head>", `    ${headFor(seo)}\n  </head>`);
  if (!withHead.includes('<div id="root"></div>')) throw new Error("index.html is missing <div id=\"root\"></div>");
  return { output: withHead.replace('<div id="root"></div>', `<div id="root">${html}</div>`), seo };
}

async function write(file, content) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
}

const urls = [];
for (const route of server.indexableRoutes()) {
  const url = server.seoFor(route).path;
  const { output } = page(url);
  // "/product/banners" is written to product/banners/index.html and served as /product/banners.
  await write(url === "/" ? path.join(dist, "index.html") : path.join(dist, url, "index.html"), output);
  urls.push(url);
}

await write(path.join(dist, "404.html"), page("/404").output);

const today = new Date().toISOString().slice(0, 10);
const priority = (url) => (url === "/" ? "1.0" : url === "/products" ? "0.9" : url.startsWith("/products/") ? "0.8" : url === "/contact" ? "0.6" : "0.7");
await write(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((url) => `  <url><loc>${server.canonicalUrl(url)}</loc><lastmod>${today}</lastmod><priority>${priority(url)}</priority></url>`).join("\n") +
    `\n</urlset>\n`,
);
await write(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${server.canonicalUrl("/sitemap.xml")}\n`);

console.log(`Pre-rendered ${urls.length} pages + 404.html, sitemap.xml, robots.txt`);
