import React, { useEffect, useRef, useState } from "react";
import { CONTACT_HREF } from "../lib/router";
import { useSiteActions } from "../lib/siteActions";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

/**
 * Top navigation. Category items open the All Products catalogue filtered to that
 * category; `category` matches the ids in src/data/catalog.ts.
 */
export type NavItem = { key: string; label: string; href: string; category?: string };

export const navItems: NavItem[] = [
  { key: "all", label: "All Products", href: "#all-products", category: "all" },
  { key: "signage-display", label: "Signage", href: "#all-products", category: "signage-display" },
  { key: "printing-stationery", label: "Printing", href: "#all-products", category: "printing-stationery" },
  { key: "stickers-labels-cards", label: "Stickers & Cards", href: "#all-products", category: "stickers-labels-cards" },
  { key: "apparel-embroidery", label: "Apparel", href: "#all-products", category: "apparel-embroidery" },
  { key: "branding-packaging", label: "Branding & Boxes", href: "#all-products", category: "branding-packaging" },
  { key: "corporate-gifts-engraving", label: "Gifts & Engraving", href: "#all-products", category: "corporate-gifts-engraving" },
  { key: "contact", label: "Contact", href: "#/contact" },
];

/** `activeKey` is the nav item to underline (one at a time), worked out by App from the page and catalogue filter. */
export function Header({ activeKey }: { activeKey?: string | null } = {}) {
  const { openSearch, showProducts } = useSiteActions();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Any navigation (logo, links, back button) closes the mobile menu.
  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, []);

  const go = (item: NavItem) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);
    if (!item.category || event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
    event.preventDefault();
    showProducts({ category: item.category === "all" ? undefined : item.category });
  };
  const linkProps = (item: NavItem) => ({
    href: item.href,
    onClick: go(item),
    className: activeKey === item.key ? "is-active" : "",
    "aria-current": activeKey === item.key ? ("page" as const) : undefined,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: close on Escape, outside tap, or when the screen grows to desktop width.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setMenuOpen(false); menuButtonRef.current?.focus(); }
    };
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1100px)");
    const onResize = () => { if (desktop.matches) setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  return (
    <header ref={headerRef} className={`site-header ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "menu-open" : ""}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="header-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <a key={item.key} {...linkProps(item)}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-button search-button" aria-label="Search products" onClick={() => { setMenuOpen(false); openSearch(); }}>
            <Icon name="search" />
          </button>
          <a className="button button-dark button-small header-quote" href={CONTACT_HREF}>Get a quote <Icon name="arrow" size={16} /></a>
          <button
            ref={menuButtonRef}
            type="button"
            className="icon-button menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>
      <nav id="mobile-menu" className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-label="Mobile navigation" inert={!menuOpen}>
        {navItems.map((item) => (
          <a key={item.key} {...linkProps(item)}>
            {item.label}<Icon name="arrow" size={17} />
          </a>
        ))}
        <a className="button button-pink mobile-menu-quote" href={CONTACT_HREF} onClick={() => setMenuOpen(false)}>
          Get a quote <Icon name="arrow" />
        </a>
      </nav>
    </header>
  );
}
