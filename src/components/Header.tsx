import React, { useEffect, useRef, useState } from "react";
import { categories, products } from "../data/catalog";
import { trackEvent } from "../lib/analytics";
import { ALL_PRODUCTS_HREF, allProductsHref, CONTACT_HREF, goToProduct, navigate } from "../lib/router";
import { useSiteActions } from "../lib/siteActions";
import { Icon, type IconName } from "./Icon";
import { Logo } from "./Logo";
import { SHOW_PAST_WORK } from "../config";

/**
 * Top navigation. Category items open the All Products catalogue filtered to that
 * category; `category` matches the ids in src/data/catalog.ts.
 */
export type NavItem = { key: string; label: string; href: string; category?: string };

export const navItems: NavItem[] = [
  { key: "all", label: "All Products", href: "/products", category: "all" },
  { key: "signage-display", label: "Signage", href: "/products/signage-display", category: "signage-display" },
  { key: "printing-stationery", label: "Printing", href: "/products/printing-stationery", category: "printing-stationery" },
  { key: "stickers-labels-cards", label: "Stickers & Cards", href: "/products/stickers-labels-cards", category: "stickers-labels-cards" },
  { key: "apparel-embroidery", label: "Apparel", href: "/products/apparel-embroidery", category: "apparel-embroidery" },
  { key: "branding-packaging", label: "Branding & Boxes", href: "/products/branding-packaging", category: "branding-packaging" },
  { key: "corporate-gifts-engraving", label: "Gifts & Engraving", href: "/products/corporate-gifts-engraving", category: "corporate-gifts-engraving" },
  { key: "contact", label: "Contact", href: "/contact" },
];

const categoryIcons: Record<string, IconName> = {
  "signage-display": "spark",
  "printing-stationery": "file",
  "stickers-labels-cards": "eye",
  "apparel-embroidery": "shield",
  "branding-packaging": "package",
  "corporate-gifts-engraving": "cube",
};

/** `activeKey` is the nav item to underline (one at a time), worked out by App from the page and catalogue filter. */
export function Header({ activeKey }: { activeKey?: string | null } = {}) {
  const { openSearch, showProducts } = useSiteActions();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState(categories[0].id);

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const activeCategory =
    categories.find((cat) => cat.id === activeCategoryId) ?? categories[0];
  const activeProducts = products.filter(
    (item) => item.categoryId === activeCategory.id,
  );

  const cancelCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setProductsMenuOpen(false);
    }, 180);
  };

  // Any navigation (logo, links, back button) closes the mobile menu and mega-menu.
  useEffect(() => {
    const close = () => {
      setMenuOpen(false);
      setProductsMenuOpen(false);
    };
    window.addEventListener("hashchange", close);
    window.addEventListener("pe:navigate", close);
    return () => window.removeEventListener("hashchange", close);
      window.removeEventListener("pe:navigate", close);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on Escape, outside tap, or desktop/mobile breakpoint switch.
  useEffect(() => {
    if (!menuOpen && !productsMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProductsMenuOpen(false);
        if (menuOpen) {
          setMenuOpen(false);
          menuButtonRef.current?.focus();
        }
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
        setProductsMenuOpen(false);
      }
    };
    const desktop = window.matchMedia("(min-width: 1100px)");
    const onResize = () => {
      if (desktop.matches) setMenuOpen(false);
      else setProductsMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen, productsMenuOpen]);

  useEffect(() => () => cancelCloseTimer(), []);

  const isProductsActive =
    productsMenuOpen ||
    (!!activeKey && activeKey !== "contact");

  return (
    <header
      ref={headerRef}
      className={`site-header ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "menu-open" : ""}`}
      onMouseLeave={scheduleClose}
    >
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="header-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`pe-nav-trigger ${isProductsActive ? "is-open" : ""}`}
            aria-expanded={productsMenuOpen}
            aria-controls="products-megamenu"
            onMouseEnter={() => {
              cancelCloseTimer();
              setProductsMenuOpen(true);
            }}
            onClick={() => {
              cancelCloseTimer();
              setProductsMenuOpen(true);
            }}
          >
            <span>Category</span>
            <span className="pe-chevron">
              <Icon name="chevron" size={14} />
            </span>
          </button>

          <a
            href={ALL_PRODUCTS_HREF}
            className={activeKey === "all" ? "is-active" : ""}
            aria-current={activeKey === "all" ? "page" : undefined}
            onMouseEnter={() => setProductsMenuOpen(false)}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
              event.preventDefault();
              setProductsMenuOpen(false);
              navigate(ALL_PRODUCTS_HREF);
            }}
          >
            All Products
          </a>

          {SHOW_PAST_WORK && (
          <a
            href="/#past-work"
            onMouseEnter={() => setProductsMenuOpen(false)}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
              event.preventDefault();
              setProductsMenuOpen(false);
              showProducts({});
            }}
          >
            Past Work
          </a>
          )}

          <a
            href={CONTACT_HREF}
            className={activeKey === "contact" ? "is-active" : ""}
            aria-current={activeKey === "contact" ? "page" : undefined}
            onMouseEnter={() => setProductsMenuOpen(false)}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
              event.preventDefault();
              setProductsMenuOpen(false);
              trackEvent("contact_click", { button_location: "header_nav", conversion_type: "secondary_engagement" });
              navigate(CONTACT_HREF);
            }}
          >
            Contact
          </a>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="icon-button search-button"
            aria-label="Search products"
            onClick={() => {
              setMenuOpen(false);
              setProductsMenuOpen(false);
              openSearch();
            }}
          >
            <Icon name="search" />
          </button>
          <a
            className="button button-dark button-small header-quote"
            href={CONTACT_HREF}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
              event.preventDefault();
              setProductsMenuOpen(false);
              trackEvent("quote_click", { button_location: "header_quote", conversion_type: "secondary_engagement" });
              navigate(CONTACT_HREF);
            }}
          >
            Get a quote <Icon name="arrow" size={16} />
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className="icon-button menu-button"
            onClick={() => {
              const next = !menuOpen;
              setMenuOpen(next);
              if (next) window.dispatchEvent(new CustomEvent("pe:close-bottom-products"));
            }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {/* Desktop Split-Pane Products Mega-Menu */}
      {productsMenuOpen && (
        <>
          <div
            className="pe-megamenu-backdrop"
            onClick={() => setProductsMenuOpen(false)}
          />
          <div className="pe-megamenu-wrap">
            <section
              id="products-megamenu"
              className="pe-megamenu"
              aria-label="Products mega menu"
              onMouseEnter={cancelCloseTimer}
              onMouseLeave={scheduleClose}
            >
              <div
                className="pe-cat-rail"
                role="tablist"
                aria-label="Product categories"
              >
                <div className="pe-cat-rail-label">Categories</div>
                {categories.map((category) => {
                  const isActive = category.id === activeCategory.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`pe-cat-rail-btn ${isActive ? "is-active" : ""}`}
                      onMouseEnter={() => setActiveCategoryId(category.id)}
                      onClick={() => setActiveCategoryId(category.id)}
                    >
                      <span className="pe-cat-rail-left">
                        <span className="pe-cat-rail-icon">
                          <Icon name={categoryIcons[category.id] ?? "cube"} size={16} />
                        </span>
                        <span>{category.label}</span>
                      </span>
                      <span className="pe-cat-rail-arrow">
                        <Icon name="chevronRight" size={14} />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pe-submenu-pane" role="tabpanel">
                <div>
                  <div className="pe-submenu-head">
                    <div>
                      <h2 className="pe-submenu-title">{activeCategory.label}</h2>
                    </div>
                    <button
                      type="button"
                      className="pe-megamenu-close"
                      onClick={() => setProductsMenuOpen(false)}
                    >
                      Close <Icon name="close" size={14} />
                    </button>
                  </div>

                  <div className="pe-submenu-grid">
                    {activeProducts.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="pe-submenu-item"
                        onClick={() => {
                          setProductsMenuOpen(false);
                          trackEvent("product_click", {
                            product_id: item.id,
                            product_name: item.name,
                            category_id: item.categoryId,
                            list_location: "header_mega_menu",
                            conversion_type: "secondary_engagement",
                          });
                          goToProduct(item.id);
                        }}
                      >
                        <span className="pe-submenu-item-left">
                          <span className="pe-submenu-dot" />
                          <span className="pe-submenu-name">{item.name}</span>
                        </span>
                        <span className="pe-submenu-arrow">
                          <Icon name="arrow" size={13} />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </>
      )}

      {/* Mobile Menu — Categories Only */}
      <nav
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? "is-open" : ""}`}
        aria-label="Mobile navigation"
        inert={!menuOpen}
      >
        {categories.map((category) => (
          <a
            key={category.id}
            href={allProductsHref(category.id)}
            className={activeKey === category.id ? "is-active" : ""}
            aria-current={activeKey === category.id ? "page" : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
              event.preventDefault();
              setMenuOpen(false);
              navigate(allProductsHref(category.id));
            }}
          >
            {category.label}<Icon name="arrow" size={17} />
          </a>
        ))}
        <a
          className="button button-pink mobile-menu-quote"
          href={CONTACT_HREF}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
            event.preventDefault();
            setMenuOpen(false);
            trackEvent("quote_click", { button_location: "mobile_menu_quote", conversion_type: "secondary_engagement" });
            navigate(CONTACT_HREF);
          }}
        >
          Get a quote <Icon name="arrow" />
        </a>
      </nav>
    </header>
  );
}
