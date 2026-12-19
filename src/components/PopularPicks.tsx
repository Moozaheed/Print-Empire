import { popularPickIds, productById } from "../data/catalog";
import { trackEvent } from "../lib/analytics";
import { Icon } from "./Icon";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";
import { quoteClick, useSiteActions } from "../lib/siteActions";
import { goToProduct, productHref } from "../lib/router";

/** Popular picks as one continuous, horizontally moving row. Pauses on hover. */
export function PopularPicks() {
  const { openQuote } = useSiteActions();
  const picks = popularPickIds.map(productById);
  // The list is rendered twice so the loop is seamless; the copy is hidden from assistive tech.
  const loop = [...picks, ...picks];
  return (
    <section className="section products-section" id="products">
      <div className="section-inner">
        <div className="heading-row">
          <SectionHeading title={<>Popular picks, made <em>your way.</em></>} />
          <a
            href="#quote"
            className="text-link reveal"
            onClick={(event) => {
              trackEvent("quote_click", {
                button_location: "popular_picks",
                conversion_type: "secondary_engagement",
              });
              quoteClick(openQuote, { product: "Something else" })(event);
            }}
          >
            Request something else <Icon name="arrow" />
          </a>
        </div>
      </div>
      <div className="marquee" aria-label="Popular products">
        <ul className="marquee-track">
          {loop.map((product, index) => {
            const copy = index >= picks.length;
            return (
              <li className="marquee-item" key={`${product.id}-${index}`} aria-hidden={copy || undefined}>
                <a
                  className="product-card"
                  href={productHref(product.id)}
                  tabIndex={copy ? -1 : undefined}
                  aria-label={copy ? undefined : `${product.name}: view options and get a quote`}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
                    event.preventDefault();
                    trackEvent("product_click", {
                      product_id: product.id,
                      product_name: product.name,
                      category_id: product.categoryId,
                      list_location: "popular_picks",
                      conversion_type: "secondary_engagement",
                    });
                    goToProduct(product.id);
                  }}
                >
                  <div className="product-visual">
                    <Photo src={product.image} alt={copy ? "" : `${product.name} example`} sizes="(min-width: 900px) 300px, 240px" fallbackPosition={product.position} loading="lazy" />
                  </div>
                  <div className="product-info"><h3>{product.name}</h3></div>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
