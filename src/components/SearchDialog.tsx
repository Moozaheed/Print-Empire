import { useMemo, useState, type KeyboardEvent } from "react";
import { categories, categoryById, products } from "../data/catalog";
import { trackEvent } from "../lib/analytics";
import { useSiteActions } from "../lib/siteActions";
import { goToProduct } from "../lib/router";
import { Icon } from "./Icon";
import { Modal } from "./Modal";
import { Photo } from "./Photo";

const suggestions = ["Business Cards", "Banners", "LED Neon Signage", "Custom Boxes", "T-Shirt Printing"];

export const normalize = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/** Products whose name or category matches every word of the query. */
export function searchProducts(query: string) {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return products;
  return products.filter((item) => {
    const haystack = normalize(`${item.name} ${categoryById(item.categoryId).label} ${item.categoryId}`);
    return words.every((word) => haystack.includes(word) || haystack.includes(word.replace(/s$/, "")));
  });
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="search-title" className="search-modal">
      {open && <SearchPanel onClose={onClose} />}
    </Modal>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const { showProducts, openQuote } = useSiteActions();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const results = useMemo(() => (query.trim() ? searchProducts(query) : []), [query]);
  const matchedCategories = useMemo(
    () => (query.trim() ? categories.filter((c) => normalize(c.label).includes(normalize(query))) : []),
    [query],
  );

  const pick = (options: { category?: string; query?: string }) => { onClose(); showProducts(options); };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") { event.preventDefault(); setCursor((c) => Math.min(c + 1, results.length - 1)); }
    if (event.key === "ArrowUp") { event.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
    if (event.key === "Enter") {
      event.preventDefault();
      if (!query.trim()) return;
      const chosen = results[cursor];
      if (chosen && results.length <= 3) { onClose(); goToProduct(chosen.id); }
      else pick({ query });
    }
  };

  return (
    <div className="search-panel">
      <h2 id="search-title" className="sr-only">Search products</h2>
      <div className="search-field">
        <Icon name="search" size={22} />
        <input
          data-autofocus
          type="search"
          placeholder="Search products, e.g. banners"
          aria-label="Search products"
          aria-controls="search-results"
          aria-activedescendant={results[cursor] ? `search-option-${results[cursor].id}` : undefined}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setCursor(0); }}
          onKeyDown={onKeyDown}
        />
      </div>

      {!query.trim() ? (
        <div className="search-suggestions">
          <span>Popular searches</span>
          <div>
            {suggestions.map((term) => <button type="button" key={term} onClick={() => setQuery(term)}>{term}</button>)}
          </div>
        </div>
      ) : (
        <>
          {matchedCategories.length > 0 && (
            <div className="search-categories">
              {matchedCategories.map((c) => (
                <button type="button" key={c.id} onClick={() => pick({ category: c.id })}>All {c.label} <Icon name="arrow" size={15} /></button>
              ))}
            </div>
          )}
          <ul className="search-results" id="search-results" role="listbox" aria-label="Matching products">
            {results.map((item, index) => (
              <li key={item.id} id={`search-option-${item.id}`} role="option" aria-selected={index === cursor}>
                <button type="button" className={index === cursor ? "is-active" : ""} onMouseEnter={() => setCursor(index)} onClick={() => { trackEvent("product_click", { product_id: item.id, product_name: item.name, category_id: item.categoryId, list_location: "search_dialog", conversion_type: "secondary_engagement" }); onClose(); goToProduct(item.id); }}>
                  <Photo src={item.image} sizes="56px" loading="lazy" fallbackPosition={item.position} />
                  <span><strong>{item.name}</strong><small>{categoryById(item.categoryId).label}</small></span>
                  <Icon name="arrow" size={17} />
                </button>
              </li>
            ))}
          </ul>
          {results.length === 0 ? (
            <div className="search-empty">
              <p>No products match “{query.trim()}”. We print plenty that isn't listed. Ask us.</p>
              <button type="button" className="button button-pink" onClick={() => { onClose(); openQuote({ product: "Something else", details: `Looking for: ${query.trim()}` }); }}>Ask about “{query.trim()}” <Icon name="arrow" /></button>
            </div>
          ) : (
            <button type="button" className="search-all" onClick={() => pick({ query })}>
              See all {results.length} result{results.length === 1 ? "" : "s"} <Icon name="arrow" size={16} />
            </button>
          )}
        </>
      )}
      <p className="sr-only" aria-live="polite">{query.trim() ? `${results.length} products found` : ""}</p>
    </div>
  );
}
