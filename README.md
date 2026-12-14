# Print Empire website

React 19 + TypeScript + Vite + Tailwind CSS 4. A single-page marketing site with no backend.

## Run it

```bash
npm install
npm run dev       # local development at http://localhost:5173
npm run build     # type-check, then build to dist/
npm run preview   # serve the built site at http://localhost:4173
```

`dist/` is plain static files. You can host it on Vercel, Netlify, Cloudflare Pages, cPanel or any static host.
It uses relative paths (`base: './'`), so it also works from a subfolder.

## Before going live

Replace the contact details in **`src/config.ts`** (`CONTACT`). They feed the footer, the quote form, every
WhatsApp button and the Call buttons. Values in `[brackets]` are shown to visitors exactly as written.

## How things work

| Feature | Where |
| --- | --- |
| Products, categories, Popular picks | `src/data/catalog.ts` |
| Product page options, prices, specs, FAQs (prices are samples, except brochures) | `src/data/productDetails.ts` |
| About & Contact page (`#/contact`), contact form | `src/pages/ContactPage.tsx` (form target: `CONTACT_FORM_ENDPOINT` in `src/config.ts`) |
| Product Details page (`#/product/<id>`) | `src/pages/ProductPage.tsx`, `src/lib/router.ts` |
| Past work gallery items | `src/data/gallery.ts` |
| Quote form (sends to WhatsApp or email, no server needed) | `src/components/QuoteDialog.tsx` |
| Product search (header icon, `/` or Ctrl/Cmd + K) | `src/components/SearchDialog.tsx` |
| Search, quote and filter actions shared across sections | `src/lib/siteActions.tsx` |
| Responsive photos (480 px and 960 px WebP) | `src/assets/img`, `src/lib/images.ts` |
| Styles and breakpoints | `src/index.css` |

### Breakpoints (mobile first)

- Base styles: phones (375 to 639 px)
- `min-width: 640px`: large phones and tablets, with 2 to 3 column grids and the header quote button
- `min-width: 900px`: tablet landscape and small laptops, with desktop section layouts, and the bottom action bar is hidden
- `min-width: 1100px`: full desktop navigation (below this width, the hamburger menu is used)
- `pointer: coarse`: 44 px tap targets on touch screens of any width

### Replacing a photo

Export two WebP files with the same key, for example `banners-480.webp` and `banners-960.webp`, into
`src/assets/img`. The original full-size photos are kept in `design-source/` and are not bundled.
