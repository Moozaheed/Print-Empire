import { categories, categoryById, products } from "../data/catalog";
import { trackEvent } from "../lib/analytics";
import { allProductsHref, goToProduct, productHref } from "../lib/router";
import { useSiteActions } from "../lib/siteActions";
import { PHONE_QUERY, useMediaQuery } from "../lib/useMediaQuery";
import { Icon } from "./Icon";
import { Photo } from "./Photo";
import { ProductWheel } from "./ProductWheel";
import { searchProducts } from "./SearchDialog";
import { SectionHeading } from "./SectionHeading";

export function AllProducts({ filter, query, onFilter, onClearQuery }: {
  filter: string;
  query: string;
  onFilter: (categoryId: string) => void;
  onClearQuery: () => void;
}) {
  const { openQuote } = useSiteActions();
  const isPhone = useMediaQuery(PHONE_QUERY);
  const isDesktopGrid = useMediaQuery("(min-width: 900px)");
  const visible = searchProducts(query).filter((item) => filter === "all" || item.categoryId === filter);
  const filterLabel = filter === "all" ? "" : categoryById(filter)?.label;
  // Homepage grid shows 2 rows on desktop/tablet; mobile wheel shows 18 products (3 per category).
  const twoRowLimit = isDesktopGrid ? 10 : 6;
  const mobileWheelItems =
    !query && filter === "all"
      ? categories.flatMap((cat) =>
          products.filter((item) => item.categoryId === cat.id).slice(0, 3),
        )
      : visible;
  const previewItems = isPhone ? mobileWheelItems : visible.slice(0, twoRowLimit);

  return (
    <section className="section all-products-section" id="all-products" aria-labelledby="all-products-title">
      <div className="section-inner">
        <div className="heading-row">
          <SectionHeading kicker="All products" title={<span id="all-products-title">Every product, <em>in one place.</em></span>} />
        </div>

        {query && (
          <div className="search-chip-row">
            <span className="search-chip">
              <Icon name="search" size={15} /> Results for “{query}”
              <button type="button" onClick={onClearQuery} aria-label="Clear search"><Icon name="close" size={15} /></button>
            </span>
          </div>
        )}

        <p className="sr-only" aria-live="polite">{`${previewItems.length} of ${visible.length} products shown${filterLabel ? ` in ${filterLabel}` : ""}${query ? ` matching ${query}` : ""}`}</p>

        {visible.length === 0 ? (
          <div className="products-empty">
            <p>Nothing in {filterLabel || "our list"} matches “{query}”.</p>
            <div>
              <button type="button" className="button button-white button-small" onClick={() => { onClearQuery(); onFilter("all"); }}>Show all products</button>
              <button type="button" className="button button-pink button-small" onClick={() => openQuote({ product: "Something else", details: `Looking for: ${query}` })}>Ask us about it <Icon name="arrow" size={16} /></button>
            </div>
          </div>
        ) : isPhone ? (
          <>
            <ProductWheel items={previewItems} />
            <div className="all-products-cta">
              <a className="button button-pink" href={allProductsHref(filter)}>
                View all products <Icon name="arrow" size={16} />
              </a>
            </div>
          </>
        ) : (
          <>
            <ul className="all-product-grid">
              {previewItems.map((item) => (
                <li key={item.id}>
                  <a
                    className="all-product-card"
                    href={productHref(item.id)}
                    aria-label={`${item.name}: view details and get a quote`}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
                      event.preventDefault();
                      trackEvent("product_click", {
                        product_id: item.id,
                        product_name: item.name,
                        category_id: item.categoryId,
                        list_location: "homepage_all_products",
                        conversion_type: "secondary_engagement",
                      });
                      goToProduct(item.id);
                    }}
                  >
                    <span className="all-product-visual">
                      <Photo src={item.image} alt={`${item.name} — Print Empire Dubai`} sizes="(min-width: 900px) 18vw, (min-width: 640px) 31vw, 46vw" fallbackPosition={item.position} loading="lazy" />
                    </span>
                    <span className="all-product-info">
                      <strong>{item.name}</strong>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="all-products-cta">
              <a className="button button-pink" href={allProductsHref(filter)}>
                View all products <Icon name="arrow" size={16} />
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
