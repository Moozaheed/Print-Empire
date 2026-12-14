import { useEffect, useRef, useState } from "react";
import { CONTACT_HREF } from "../lib/router";
import { useSiteActions } from "../lib/siteActions";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

export const navItems = [
  { label: "Printing", href: "#printing" },
  { label: "Signage", href: "#signage" },
  { label: "Branding", href: "#branding" },
  { label: "Gifts", href: "#gifts" },
  { label: "Packaging", href: "#packaging" },
  { label: "Apparel", href: "#apparel" },
  { label: "All Products", href: "#all-products" },
  { label: "Contact", href: "#/contact" },
];

/** Highlights the nav item whose section is currently in view. */
function useActiveSection(hrefs: string[]) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const targets = hrefs.map((href) => document.querySelector(href)).filter((el): el is Element => !!el);
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(`#${entry.target.id}`, entry.isIntersecting ? entry.intersectionRatio : 0));
        let best = "";
        let bestRatio = 0;
        visible.forEach((ratio, id) => {
          if (ratio > bestRatio) { best = id; bestRatio = ratio; }
        });
        setActive(best);
      },
      { rootMargin: "-80px 0px -45% 0px", threshold: [0, 0.15, 0.35, 0.6] },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [hrefs.join("|")]);
  return active;
}

export function Header({ currentHref }: { currentHref?: string } = {}) {
  const { openSearch } = useSiteActions();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const sectionActive = useActiveSection(navItems.map((item) => item.href).filter((href) => !href.startsWith("#/")));
  const active = currentHref ?? sectionActive;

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
            <a key={item.href} href={item.href} className={active === item.href ? "is-active" : ""} aria-current={active === item.href ? "location" : undefined}>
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
          <a onClick={() => setMenuOpen(false)} key={item.href} href={item.href} className={active === item.href ? "is-active" : ""}>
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
