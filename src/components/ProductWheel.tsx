import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Product } from "../data/catalog";
import { formatNumber, getProductDetails } from "../data/productDetails";
import { goToProduct, productHref } from "../lib/router";
import { useSiteActions } from "../lib/siteActions";
import { Photo } from "./Photo";

// Mobile-only "wheel" carousel for the All Products section.
// The active card sits upright in the middle; neighbours fan out along an arc.
// Prices are the lowest tier already listed in src/data/productDetails.ts.

const VISIBLE = 2; // cards drawn on each side of the active one
const SWIPE_PX = 40; // drag distance that counts as a swipe
const LOCK_MS = 280; // ignore repeat taps on the arrows for this long

const WISHLIST_KEY = "pe-wishlist";

function readWishlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function saveWishlist(ids: string[]) {
  try {
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable: keep the in-memory list */
  }
}

function startingPrice(id: string) {
  const details = getProductDetails(id);
  const first = details?.tiers[0];
  return first ? `From AED ${formatNumber(first.price)}` : "Price on request";
}

/** Shortest signed distance from the active index, wrapping around the list. */
function offsetOf(index: number, active: number, count: number) {
  let offset = index - active;
  if (offset > count / 2) offset -= count;
  if (offset < -count / 2) offset += count;
  return offset;
}

export function ProductWheel({ items }: { items: Product[] }) {
  const { openQuote } = useSiteActions();
  const count = items.length;
  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(0); // live drag in "cards" (fraction of one step)
  const [dragging, setDragging] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(readWishlist);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number; moved: boolean; horizontal: boolean | null } | null>(null);
  const suppressClick = useRef(false);
  const lockUntil = useRef(0);

  // A new filter or search gives a new list: start again from the first card.
  const listKey = items.map((item) => item.id).join(",");
  useEffect(() => { setActive(0); }, [listKey]);

  const goTo = useCallback((index: number) => {
    if (!count) return;
    setActive(((index % count) + count) % count);
  }, [count]);

  const step = useCallback((direction: number) => {
    const now = performance.now();
    if (now < lockUntil.current) return;
    lockUntil.current = now + LOCK_MS;
    setActive((current) => (((current + direction) % count) + count) % count);
  }, [count]);

  const stepWidth = () => (stageRef.current?.querySelector<HTMLElement>(".wheel-card")?.offsetWidth ?? 240) * 0.62;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, horizontal: null };
    suppressClick.current = false;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (!p || p.id !== event.pointerId) return;
    const dx = event.clientX - p.x;
    const dy = event.clientY - p.y;
    if (p.horizontal === null && Math.hypot(dx, dy) > 8) {
      p.horizontal = Math.abs(dx) > Math.abs(dy);
      if (p.horizontal) {
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
      }
    }
    if (!p.horizontal) return;
    p.moved = true;
    // Resist past one and a half cards so a long drag still feels attached.
    const raw = dx / stepWidth();
    setDrag(Math.max(-1.5, Math.min(1.5, raw)));
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (!p || p.id !== event.pointerId) return;
    pointer.current = null;
    if (p.horizontal && p.moved) {
      const dx = event.clientX - p.x;
      suppressClick.current = true;
      if (Math.abs(dx) >= SWIPE_PX) {
        const cards = Math.max(1, Math.min(2, Math.round(Math.abs(dx) / stepWidth())));
        setActive((current) => (((current - Math.sign(dx) * cards) % count) + count) % count);
        lockUntil.current = performance.now() + LOCK_MS;
      }
    }
    setDrag(0);
    setDragging(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
  };

  const toggleWish = (id: string) => {
    setWishlist((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      saveWishlist(next);
      return next;
    });
  };

  if (!count) return null;
  const current = items[active] ?? items[0];

  return (
    <div className="wheel" aria-roledescription="carousel" aria-label="Products">
      <div className="wheel-dots" role="group" aria-label="Choose a product">
        {items.map((item, index) => (
          <button
            type="button"
            key={item.id}
            className={`wheel-dot ${index === active ? "is-active" : ""}`}
            aria-label={`Show ${item.name}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => goTo(index)}
          />
        ))}
      </div>

      <div
        ref={stageRef}
        className={`wheel-stage ${dragging ? "is-dragging" : ""}`}
        tabIndex={0}
        aria-label="Swipe or use the arrow keys to browse products"
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(event) => {
          if (suppressClick.current) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}
      >
        {items.map((item, index) => {
          const offset = offsetOf(index, active, count);
          const hidden = Math.abs(offset) > VISIBLE;
          const isActive = offset === 0;
          const liked = wishlist.includes(item.id);
          return (
            <article
              key={item.id}
              className={`wheel-card ${isActive ? "is-active" : ""} ${hidden ? "is-hidden" : ""}`}
              style={{ "--o": offset - drag, "--abs": Math.abs(offset - drag), zIndex: 20 - Math.abs(offset) } as CSSProperties}
              aria-hidden={!isActive}
              inert={hidden}
              onClickCapture={(event) => {
                // A tap on a side card brings it to the middle instead of opening it.
                if (isActive) return;
                event.preventDefault();
                event.stopPropagation();
                goTo(index);
              }}
            >
              <a className="wheel-link" href={productHref(item.id)} tabIndex={isActive ? undefined : -1} aria-label={`${item.name}: view details`} onClick={(event) => { event.preventDefault(); goToProduct(item.id); }}>
                <span className="wheel-image">
                  <Photo src={item.image} alt="" sizes="(max-width: 639px) 70vw, 1px" fallbackPosition={item.position} loading={Math.abs(offset) <= VISIBLE ? "eager" : "lazy"} draggable={false} />
                </span>
              </a>
              <button
                type="button"
                className={`wheel-heart ${liked ? "is-liked" : ""}`}
                tabIndex={isActive ? undefined : -1}
                aria-pressed={liked}
                aria-label={liked ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
                onClick={() => toggleWish(item.id)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.3-4.4-9.2-9A5.1 5.1 0 0 1 12 6.6a5.1 5.1 0 0 1 9.2 4.7c-1.9 4.6-9.2 9-9.2 9Z" /></svg>
              </button>
              <div className="wheel-footer">
                <span className="wheel-text">
                  <strong>{item.name}</strong>
                  <span>{startingPrice(item.id)}</span>
                </span>
                <button type="button" className="wheel-cart" tabIndex={isActive ? undefined : -1} aria-label={`Get a quote for ${item.name}`} onClick={() => openQuote({ product: item.name })}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 4.5h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.7a1.6 1.6 0 0 0 1.6-1.2l1.6-6.3H7" /><circle cx="10" cy="19.6" r="1.3" /><circle cx="17" cy="19.6" r="1.3" /></svg>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="wheel-controls">
        <button type="button" className="wheel-arrow" aria-label="Previous product" onClick={() => step(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6" /></svg>
        </button>
        <span className="wheel-count" aria-live="polite">
          <span className="sr-only">{current.name}, </span>{active + 1} / {count}
        </span>
        <button type="button" className="wheel-arrow" aria-label="Next product" onClick={() => step(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  );
}
