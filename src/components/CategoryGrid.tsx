import { categories } from "../data/catalog";
import { allProductsHref } from "../lib/router";
import { Photo } from "./Photo";

// Category ids that have no dedicated section get their nav anchor on the card itself.
const anchoredOnCard = new Set([
  "printing-stationery",
  "stickers-labels-cards",
  "apparel-embroidery",
  "branding-packaging",
  "corporate-gifts-engraving",
]);

export function CategoryGrid({ onExplore }: { onExplore: (categoryId: string) => void }) {
  return (
    <section className="section categories-section" id="signage-display">
      <div className="section-inner">
        <h2 className="statement-heading reveal">Quality in <em>Every Solution</em></h2>
        <div className="category-grid">
          {categories.map((category, index) => {
            return (
              <article className="category-card reveal" id={anchoredOnCard.has(category.id) ? category.id : undefined} key={category.id} style={{ transitionDelay: `${index * 60}ms` }}>
                <Photo src={category.image} alt={`${category.label} — Print Empire Dubai`} sizes="(min-width: 900px) 30vw, (min-width: 640px) 46vw, 92vw" fallbackPosition={category.position} loading="lazy" />
                <span className="category-shade" />
                {/* Desktop shows name + Explore in one bar; smaller screens lay the two out separately. */}
                <div className="category-bar">
                <div className="category-copy">
                  <h3>{category.label}</h3>
                  <p>{category.description}</p>
                </div>
                <a className="category-explore" href={allProductsHref(category.id)} onClick={(event) => { event.preventDefault(); onExplore(category.id); }} aria-label={`Explore ${category.label}`}>
                  Explore<span className="category-explore-arrow" aria-hidden="true"> →</span>
                </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
