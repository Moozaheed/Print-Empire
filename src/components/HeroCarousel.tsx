import { useEffect, useRef, useState } from "react";
import { HERO_AUTOPLAY_MS } from "../config";
import { categories, categoryById, products } from "../data/catalog";
import { goToProduct, productHref } from "../lib/router";
import { Icon } from "./Icon";
import { Photo } from "./Photo";
import { quoteClick, useSiteActions } from "../lib/siteActions";

/** Position class for a card `offset` steps away from the active one. */
function positionClass(offset: number) {
  if (offset < -2) return "pos-hidden-left";
  if (offset > 2) return "pos-hidden-right";
  return offset < 0 ? `pos-neg-${-offset}` : `pos-${offset}`;
}

export function HeroCarousel() {
  const { openQuote } = useSiteActions();
  const [slide, setSlide] = useState(0);
  const [previousCategory, setPreviousCategory] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const swipeStart = useRef<number | null>(null);
  const total = products.length;
  const activeCategory = products[slide].categoryId;

  const goTo = (next: number) => {
    const normalized = (next + total) % total;
    if (normalized === slide) return;
    const nextCategory = products[normalized].categoryId;
    if (nextCategory !== activeCategory) setPreviousCategory(activeCategory);
    setSlide(normalized);
  };

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    const onVisibility = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const paused = hovered || focused || reducedMotion || pageHidden;
  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => goTo(slide + 1), HERO_AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [slide, paused]);

  return (
    <section
      className={`hero curved-hero ${paused ? "is-paused" : ""}`}
      aria-roledescription="carousel"
      aria-label="Print Empire products"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setFocused(false); }}
    >
      <div className="hero-glow" />
      <div className="carousel-heading">
        {categories.map((item) => (
          <div
            className={`carousel-heading-item ${activeCategory === item.id ? "is-active" : ""} ${previousCategory === item.id ? "is-exiting" : ""}`}
            aria-hidden={activeCategory !== item.id}
            key={item.id}
          >
            <h1>{item.headline} <em>{item.accent}</em></h1>
          </div>
        ))}
      </div>

      <div
        className="arc-stage"
        tabIndex={0}
        aria-label="Product slideshow. Use the left and right arrow keys to browse."
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") goTo(slide + 1);
          if (event.key === "ArrowLeft") goTo(slide - 1);
        }}
        onPointerDown={(event) => { swipeStart.current = event.clientX; }}
        onPointerUp={(event) => {
          if (swipeStart.current === null) return;
          const distance = event.clientX - swipeStart.current;
          if (Math.abs(distance) > 45) goTo(slide + (distance < 0 ? 1 : -1));
          swipeStart.current = null;
        }}
        onPointerCancel={() => { swipeStart.current = null; }}
      >
        {products.map((item, index) => {
          let offset = (index - slide + total) % total;
          if (offset > total / 2) offset -= total;
          const visible = Math.abs(offset) <= 2;
          return (
            <button
              className={`arc-card ${positionClass(offset)} ${offset === 0 ? "is-active" : ""}`}
              onClick={() => goToProduct(item.id)}
              aria-label={`${item.name}, ${categoryById(item.categoryId).label}${offset === 0 ? " (current)" : ""}`}
              aria-current={offset === 0 ? "true" : undefined}
              tabIndex={visible ? 0 : -1}
              aria-hidden={!visible}
              key={item.id}
            >
              <Photo src={item.image} sizes="(min-width: 900px) 360px, 260px" fallbackPosition={item.position} loading={visible ? "eager" : "lazy"} />
              <span className="card-shade" />
              <span className="card-copy"><strong>{item.name}</strong></span>
            </button>
          );
        })}
        <button className="stage-arrow stage-prev" onClick={() => goTo(slide - 1)} aria-label="Previous product"><Icon name="chevronLeft" size={22} /></button>
        <button className="stage-arrow stage-next" onClick={() => goTo(slide + 1)} aria-label="Next product"><Icon name="chevronRight" size={22} /></button>
      </div>
      <p className="sr-only" aria-live="polite">{`Product ${slide + 1} of ${total}: ${products[slide].name}`}</p>

      <div className="carousel-bottom">
        <div className="hero-buttons">
          <a href="#quote" className="button button-pink" onClick={quoteClick(openQuote, { product: products[slide].name })}>Get a quote <Icon name="arrow" /></a>
          <a href={productHref(products[slide].id)} className="button button-glass">Browse products</a>
        </div>
      </div>
    </section>
  );
}
