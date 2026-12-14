import { categories, productsIn } from "../data/catalog";
import { Photo } from "./Photo";

// Category ids that have no dedicated section get their nav anchor on the card itself.
const anchoredOnCard = new Set(["branding", "gifts", "packaging", "apparel"]);

export function CategoryGrid({ onExplore }: { onExplore: (categoryId: string) => void }) {
  return (
    <section className="section categories-section" id="printing">
      <div className="section-inner">
        <h2 className="statement-heading reveal">Quality in <em>Every Solution</em></h2>
        <div className="category-grid">
          {categories.map((category, index) => {
            const items = productsIn(category.id);
            return (
              <article className="category-card reveal" id={anchoredOnCard.has(category.id) ? category.id : undefined} key={category.id} style={{ transitionDelay: `${index * 60}ms` }}>
                <Photo src={category.image} sizes="(min-width: 900px) 30vw, (min-width: 640px) 46vw, 92vw" fallbackPosition={category.position} loading="lazy" />
                <span className="category-shade" />
                <div className="category-copy">
                  <h3>{category.label}</h3>
                  <p>{items.map((item) => item.name).join(" · ")}</p>
                </div>
                <a className="category-explore" href="#all-products" onClick={(event) => { event.preventDefault(); onExplore(category.id); }} aria-label={`Explore ${category.label}`}>
                  Explore<span className="category-explore-arrow" aria-hidden="true"> →</span>
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
