import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AllProducts } from "./components/AllProducts";
import { CategoryGrid } from "./components/CategoryGrid";
import { FaqStack } from "./components/FaqStack";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { Header, navItems } from "./components/Header";
import { HeroCarousel } from "./components/HeroCarousel";
import { Icon, type IconName } from "./components/Icon";
import { Logo } from "./components/Logo";
import { PastWorkGallery } from "./components/PastWorkGallery";
import { Photo } from "./components/Photo";
import { PopularPicks } from "./components/PopularPicks";
import { QuoteDialog } from "./components/QuoteDialog";
import { SearchDialog } from "./components/SearchDialog";
import { ServiceHighlights } from "./components/ServiceHighlights";
import { COMPANY, CONTACT, emailLink, phoneLink, whatsappLink, SHOW_PAST_WORK } from "./config";
import { categories, productById, products, sitePhotos } from "./data/catalog";
import { AllProductsPage } from "./pages/AllProductsPage";
import { ContactPage } from "./pages/ContactPage";
import { ProductPage } from "./pages/ProductPage";
import { trackEvent, trackPageView } from "./lib/analytics";
import { allProductsHref, CONTACT_HREF, goHome, navigate, goToProducts, isProductRoute, parseLocation, productHref, useLocation } from "./lib/router";
import { applySeo } from "./lib/headManager";
import { quoteClick, scrollToId, SiteActionsContext, type QuoteRequest, type SiteActions } from "./lib/siteActions";

const footerServices = navItems.filter((item) => item.category && item.category !== "all");
const chatLink = whatsappLink("Hi Print Empire, I'd like to talk about a project.");

function NotFoundPage() {
  return (
    <section className="pd-page pd-missing">
      <h1>We couldn't find that page.</h1>
      <p>The link may be old or mistyped. Browse our products or message us on WhatsApp.</p>
      <a className="button button-pink" href="/products">See all products <Icon name="arrow" /></a>
    </section>
  );
}

function App() {
  const [productFilter, setProductFilter] = useState("all");
  const [productQuery, setProductQuery] = useState("");
  const [quoteRequest, setQuoteRequest] = useState<QuoteRequest | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [expandedBottomCat, setExpandedBottomCat] = useState<string | null>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const route = parseLocation(location);
  useEffect(() => {
    applySeo(route);
    trackPageView(
      typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : location,
      document.title,
      route.page,
    );
  }, [location]);

  // Scroll handling between the homepage and product pages.
  const homeScroll = useRef<{ hash: string; y: number } | null>(null);
  const forceSection = useRef(false);
  const previousPage = useRef(route.page);
  useEffect(() => {
    if (route.page !== "home") return;
    const save = () => { homeScroll.current = { hash: window.location.hash, y: window.scrollY }; };
    save();
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [route.page]);
  useLayoutEffect(() => {
    const previous = previousPage.current;
    previousPage.current = route.page;
    const jump = (top: number) => window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
    if (route.page !== "home") { jump(0); return; }
    if (previous === "home") return;
    const saved = homeScroll.current;
    if (!forceSection.current && saved && saved.hash === window.location.hash) {
      jump(saved.y);
    } else if (route.section) {
      const toSection = () => document.getElementById(route.section!)?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
      toSection();
      window.setTimeout(toSection, 350); // again once images above have their size
    } else {
      jump(0);
    }
    forceSection.current = false;
  }, [location]);

  // Navbar highlight follows the catalogue filter while the catalogue is in view,
  // or right after a nav / filter action that is taking the visitor there.
  const [catalogInView, setCatalogInView] = useState(false);
  const [navRequested, setNavRequested] = useState(false);
  useEffect(() => {
    if (route.page !== "home") { setCatalogInView(false); return; }
    const catalog = document.getElementById("all-products");
    if (!catalog) return;
    const observer = new IntersectionObserver(([entry]) => {
      setCatalogInView(entry.isIntersecting);
      if (!entry.isIntersecting) setNavRequested(false);
    }, { rootMargin: "-80px 0px -35% 0px" });
    observer.observe(catalog);
    return () => observer.disconnect();
  }, [route.page]);

  const showProducts = useCallback<SiteActions["showProducts"]>(({ category, query }) => {
    setNavRequested(true);
    setProductFilter(category ?? "all");
    setProductQuery(query?.trim() ?? "");
    if (isProductRoute()) {
      forceSection.current = true;
      goHome("all-products");
      return;
    }
    requestAnimationFrame(() => scrollToId("all-products"));
  }, []);

  const actions = useMemo<SiteActions>(() => ({
    openQuote: (request = {}) => setQuoteRequest(request),
    openSearch: () => setSearchOpen(true),
    showProducts,
  }), [showProducts]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("is-visible")),
      { threshold: 0.12 },
    );
    const observeAll = () => appRef.current?.querySelectorAll(".reveal:not(.is-visible)").forEach((node) => observer.observe(node));
    observeAll();
    // Catch sections whose content renders later (filters, search results).
    const mutations = new MutationObserver(observeAll);
    if (appRef.current) mutations.observe(appRef.current, { childList: true, subtree: true });
    return () => { observer.disconnect(); mutations.disconnect(); };
  }, []);

  useEffect(() => {
    const closeBottom = () => setMobileProductsOpen(false);
    window.addEventListener("hashchange", closeBottom);
    window.addEventListener("pe:navigate", closeBottom);
    window.addEventListener("pe:close-bottom-products", closeBottom);
    return () => {
      window.removeEventListener("hashchange", closeBottom);
      window.removeEventListener("pe:navigate", closeBottom);
      window.removeEventListener("pe:close-bottom-products", closeBottom);
    };
  }, []);

  useEffect(() => {
    if (!mobileProductsOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileProductsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileProductsOpen]);

  // Keyboard shortcut: "/" or Ctrl/Cmd+K opens search.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement)?.closest?.("input, textarea, select, [contenteditable]");
      if (typing || document.querySelector("dialog[open]")) return;
      if (event.key === "/" || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const quote = (request?: QuoteRequest) => quoteClick(actions.openQuote, request);

  // Which bottom-bar tab to highlight on phones and tablets (only one active at a time).
  const bottomActive = quoteRequest ? "quote"
    : mobileProductsOpen ? "products"
    : route.page === "product" || route.page === "all-products" || (route.page === "home" && catalogInView) ? "products"
    : route.page === "home" ? "home"
    : null;

  return (
    <SiteActionsContext.Provider value={actions}>
    <div ref={appRef} className="app-shell" id="top">
      <Header
        key={route.page}
        activeKey={
          route.page === "contact" ? "contact"
            : route.page === "all-products" ? (route.category ?? "all")
            : route.page === "product" ? (productById(route.id)?.categoryId ?? "all")
            : catalogInView || navRequested ? productFilter : null
        }
      />

      <main id="main" tabIndex={-1}>
        {route.page === "product" ? <ProductPage id={route.id} />
          : route.page === "all-products" ? <AllProductsPage key={route.category ?? "all"} initialCategory={route.category} />
          : route.page === "contact" ? <ContactPage />
          : route.page === "not-found" ? <NotFoundPage />
          : (
        <>
        <HeroCarousel />

        <ServiceHighlights />

        <CategoryGrid onExplore={(category) => goToProducts(category)} />

        <PopularPicks />

        <AllProducts
          filter={productFilter}
          query={productQuery}
          onFilter={(category) => { setNavRequested(true); setProductFilter(category); }}
          onClearQuery={() => setProductQuery("")}
        />

        <section className="signage-feature" id="signage">
          <Photo className="signage-bg" src={sitePhotos.exhibitionStand} alt="" sizes="100vw" fallbackPosition="50%" />
          <div className="signage-wash" />
          <div className="feature-content reveal">
            <span className="eyebrow eyebrow-light">Built to get you noticed</span>
            <h2>Make your mark.<br /><em>Then make it massive.</em></h2>
            <p>From a single fascia sign to a complete branded environment, we handle the details from concept to installation.</p>
            <a href="#all-products" className="button button-white" onClick={(event) => { event.preventDefault(); showProducts({ category: "signage" }); }}>Explore signage <Icon name="arrow" /></a>
          </div>
          <div className="feature-note"><span>Dimensional signs</span><span>Vehicle graphics</span><span>Wayfinding</span></div>
        </section>

        {SHOW_PAST_WORK && <PastWorkGallery />}

        <FaqStack />

        <section className="final-cta" id="quote" aria-labelledby="quote-heading">
          <div className="cta-glow" aria-hidden="true"><span /><span /></div>
          <div className="final-cta-inner reveal">
            <span className="eyebrow eyebrow-light">Let's make something brilliant</span>
            <h2 id="quote-heading">Your next project starts with <em>a conversation.</em></h2>
            <p>Tell us what you're planning. We'll help with the details, confirm the cost and make it happen.</p>
            <div className="cta-buttons">
              <button type="button" className="button button-pink" onClick={() => actions.openQuote()}>Request a quote <Icon name="arrow" /></button>
              <a className="button button-whatsapp" href={chatLink} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /> Chat on WhatsApp</a>
            </div>
          </div>
        </section>

        </>
        )}
      </main>

      <footer id="contact" className="site-footer" aria-label="Print Empire site footer">
        <div className="ft-container">
          <div className="ft-brand">
            <Logo light />
            <p className="ft-tagline">Design, print and branding made to build your empire.</p>
          </div>

          <nav className="ft-nav" aria-labelledby="footer-services-title">
            <h2 id="footer-services-title" className="sr-only">Printing services</h2>
            <ul>
              {footerServices.map((item) => (
                <li key={item.key}>
                  <a href={item.href} onClick={(event) => { event.preventDefault(); showProducts({ category: item.category }); }}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="ft-nav ft-nav-primary" aria-labelledby="footer-start-title">
            <h2 id="footer-start-title" className="sr-only">Get started</h2>
            <ul>
              <li><a href="#quote" onClick={quote()}>Request a quote</a></li>
              <li><a href="/products" onClick={(event) => { event.preventDefault(); showProducts({}); }}>Browse products</a></li>
              <li><a href={CONTACT_HREF} onClick={(event) => { event.preventDefault(); navigate(CONTACT_HREF); }}>Contact us</a></li>
            </ul>
          </nav>

          <address className="ft-contact">
            <h2 className="sr-only">Visit or contact Print Empire</h2>
            <ul>
              <li><span className="ft-contact-item"><Icon name="pin" size={16} /><span>{CONTACT.address}</span></span></li>
              {CONTACT.hours.map((line) => (
                <li key={line.days}><span className="ft-contact-item"><Icon name="clock" size={16} /><span>{line.days}: {line.time}</span></span></li>
              ))}
              <li><a className="ft-contact-item" href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${CONTACT.whatsappDisplay} (opens in a new tab)`}><Icon name="whatsapp" size={16} /><span>{CONTACT.whatsappDisplay}</span></a></li>
              <li><a className="ft-contact-item" href={emailLink()}><Icon name="quote" size={16} /><span>{CONTACT.emailDisplay}</span></a></li>
            </ul>
          </address>

          <ul className="ft-socials" aria-label="Print Empire on social media">
            <li>
              <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer me" aria-label="Instagram (opens in a new tab)">
                <Icon name="instagram" size={18} /><span className="sr-only">Instagram</span>
              </a>
            </li>
            <li>
              <a href={CONTACT.facebookUrl} target="_blank" rel="noopener noreferrer me" aria-label="Facebook (opens in a new tab)">
                <Icon name="facebook" size={18} /><span className="sr-only">Facebook</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="ft-bottom">
          <span className="ft-bottom-spacer" aria-hidden="true" />
          <small className="ft-copy">© {new Date().getFullYear()} Print Empire. All rights reserved. · <a className="footer-credit" href={COMPANY.url} target="_blank" rel="noopener noreferrer" aria-label={`${COMPANY.name} (opens in a new tab)`}>{COMPANY.name}</a></small>
          <a href="#top" className="back-to-top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Back to top <Icon name="chevronRight" size={14} /></a>
        </div>
      </footer>

      {mobileProductsOpen && (
        <>
          <div className="bottom-products-backdrop" onClick={() => setMobileProductsOpen(false)} />
          <nav className="bottom-products-sheet" aria-label="Product categories">
            <div className="bottom-products-head">
              <span>Categories</span>
              <button type="button" className="icon-button" aria-label="Close categories" onClick={() => setMobileProductsOpen(false)}>
                <Icon name="close" size={18} />
              </button>
            </div>
            {categories.map((category) => {
              const isExpanded = expandedBottomCat === category.id;
              const categoryProducts = products.filter((item) => item.categoryId === category.id);
              return (
                <div key={category.id} className="bottom-products-group">
                  <button
                    type="button"
                    className={`bottom-products-cat ${isExpanded ? "is-expanded" : ""}`}
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedBottomCat(isExpanded ? null : category.id)}
                  >
                    <span>{category.label}</span>
                    <span className="bottom-products-chevron">
                      <Icon name="chevron" size={17} />
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="bottom-products-sublist">
                      {categoryProducts.map((item) => (
                        <a
                          key={item.id}
                          href={productHref(item.id)}
                          onClick={() => setMobileProductsOpen(false)}
                        >
                          <span className="bottom-products-dot" aria-hidden="true" />
                          <span>{item.name}</span>
                        </a>
                      ))}
                      <a
                        className="bottom-products-viewall"
                        href={allProductsHref(category.id)}
                        onClick={() => setMobileProductsOpen(false)}
                      >
                        <span>View all {category.label}</span>
                        <Icon name="arrow" size={15} />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </>
      )}

      <nav className="mobile-bottom-bar" aria-label="Quick actions">
        {([
          ["home", "#top", "home", "Home", (event) => {
            event.preventDefault();
            setMobileProductsOpen(false);
            if (route.page !== "home") goHome();
            else window.scrollTo({ top: 0, behavior: "smooth" });
          }],
          ["products", "#all-products", "package", "Products", (event) => {
            event.preventDefault();
            setMobileProductsOpen((open) => !open);
          }],
          ["call", phoneLink, "phone", "Call"],
          ["quote", "#quote", "quote", "Quote", (event) => {
            setMobileProductsOpen(false);
            quote()(event);
          }],
        ] as [string, string, IconName, string, ((event: React.MouseEvent<HTMLAnchorElement>) => void)?][]).map(([key, href, icon, label, onClick]) => {
          const isActive = bottomActive === key;
          return (
            <a href={href} key={key} onClick={onClick} className={isActive ? "is-active" : ""} aria-current={isActive ? "page" : undefined}>
              <Icon name={icon} /><span>{label}</span>
            </a>
          );
        })}
      </nav>

      <FloatingWhatsApp />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      <QuoteDialog request={quoteRequest} onClose={() => setQuoteRequest(null)} />
    </div>
    </SiteActionsContext.Provider>
  );
}

export default App;
