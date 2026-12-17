import { useMemo, useState } from "react";
import { Icon, type IconName } from "../components/Icon";
import { Photo } from "../components/Photo";
import { categories, products } from "../data/catalog";
import { productHref } from "../lib/router";

const categoryIcons: Record<string, IconName> = {
  "signage-display": "spark",
  "printing-stationery": "file",
  "stickers-labels-cards": "eye",
  "apparel-embroidery": "shield",
  "branding-packaging": "package",
  "corporate-gifts-engraving": "cube",
};

export function AllProductsPage({ initialCategory }: { initialCategory?: string }) {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory && categories.some((c) => c.id === initialCategory)
      ? initialCategory
      : "all",
  );
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    return categories
      .filter((cat) => selectedCategory === "all" || cat.id === selectedCategory)
      .map((cat) => ({
        ...cat,
        items: products.filter(
          (item) =>
            item.categoryId === cat.id &&
            (!normalizedQuery ||
              item.name.toLowerCase().includes(normalizedQuery) ||
              cat.label.toLowerCase().includes(normalizedQuery)),
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [selectedCategory, normalizedQuery]);

  const totalVisible = filteredSections.reduce((sum, sec) => sum + sec.items.length, 0);

  return (
    <div className="ap-page">
      <section className="ap-hero" aria-labelledby="ap-page-title">
        <div className="ap-hero-inner">
          <div className="ap-hero-top">
            <div>
              <span className="ap-eyebrow">All Products</span>
              <h1 id="ap-page-title" className="ap-title">
                Every product, <em>in one place.</em>
              </h1>
              <p className="ap-subtitle">
                Browse our complete catalog across signage, printing, stickers,
                apparel, packaging, and corporate gifts.
              </p>
            </div>

            <div className="ap-search-wrap">
              <span className="ap-search-icon">
                <Icon name="search" size={17} />
              </span>
              <input
                type="search"
                className="ap-search-input"
                placeholder="Search products..."
                aria-label="Search all products"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className="ap-search-clear"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="ap-filters-row">
            <div className="ap-filters" role="group" aria-label="Filter by category">
              <button
                type="button"
                className={`ap-filter-btn ${selectedCategory === "all" ? "is-active" : ""}`}
                onClick={() => setSelectedCategory("all")}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`ap-filter-btn ${selectedCategory === cat.id ? "is-active" : ""}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <span className="ap-result-meta">
              Showing {totalVisible} {totalVisible === 1 ? "product" : "products"}
            </span>
          </div>
        </div>
      </section>

      <div className="ap-main">
        {filteredSections.length === 0 ? (
          <div className="ap-empty">
            <p>No products match “{query}”.</p>
            <button
              type="button"
              className="button button-pink button-small"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
            >
              Reset filters <Icon name="arrow" size={15} />
            </button>
          </div>
        ) : (
          filteredSections.map((category) => (
            <section
              key={category.id}
              className="ap-cat-section"
              aria-labelledby={`ap-heading-${category.id}`}
            >
              <div className="ap-cat-head">
                <div className="ap-cat-title-row">
                  <span className="ap-cat-icon">
                    <Icon name={categoryIcons[category.id] ?? "cube"} size={18} />
                  </span>
                  <div>
                    <h2 id={`ap-heading-${category.id}`} className="ap-cat-title">
                      {category.label}
                    </h2>
                    <p className="ap-cat-desc">{category.description}</p>
                  </div>
                </div>
              </div>

              <ul className="ap-grid">
                {category.items.map((item) => (
                  <li key={item.id}>
                    <a
                      className="ap-card"
                      href={productHref(item.id)}
                      aria-label={`${item.name}: view details and get a quote`}
                    >
                      <span className="ap-card-visual">
                        <Photo
                          src={item.image}
                          alt={item.name}
                          sizes="(min-width: 1120px) 22vw, (min-width: 780px) 30vw, 46vw"
                          fallbackPosition={item.position}
                          loading="lazy"
                        />
                      </span>
                      <span className="ap-card-body">
                        <span>
                          <span className="ap-card-cat">{category.label}</span>
                          <span className="ap-card-name">{item.name}</span>
                        </span>
                        <span className="ap-card-cta">
                          View details <Icon name="arrow" size={14} />
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
