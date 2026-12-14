import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../components/Icon";
import { Photo } from "../components/Photo";
import { whatsappLink } from "../config";
import { categoryLabel, formatNumber, getProductDetails, relatedProducts, type GalleryView, type OptionGroup, type ProductDetails } from "../data/productDetails";
import { goHome, productHref } from "../lib/router";
import { useSiteActions } from "../lib/siteActions";

/** UAE dirham sign. Drawn as an icon because few fonts include the new Unicode symbol yet. */
function Dirham({ className = "" }: { className?: string }) {
  return (
    <span className={`dirham ${className}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M7.5 3.5v17h3.6a8.5 8.5 0 0 0 0-17Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M3 10h17.5M3 14h17.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="sr-only">AED </span>
    </span>
  );
}

export function ProductPage({ id }: { id: string }) {
  const details = useMemo(() => getProductDetails(id), [id]);
  if (!details) return <ProductNotFound />;
  return <ProductView details={details} key={id} />;
}

function ProductNotFound() {
  return (
    <section className="pd-page pd-missing">
      <h1>We couldn't find that product.</h1>
      <p>It may have been renamed or removed.</p>
      <a className="button button-pink" href="#all-products">See all products <Icon name="arrow" /></a>
    </section>
  );
}

function ProductView({ details }: { details: ProductDetails }) {
  const { openQuote, showProducts } = useSiteActions();
  const { product } = details;
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(details.groups.map((group) => [group.id, group.choices[0]])),
  );
  const [tierIndex, setTierIndex] = useState(Math.min(1, details.tiers.length - 1));
  const tier = details.tiers[tierIndex];
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = `${details.title} | Print Empire`;
    headingRef.current?.focus({ preventScroll: true });
    return () => { document.title = "Print Empire | Design, Print and Branding"; };
  }, [details.title]);

  const quantityLabel = `${formatNumber(tier.quantity)} ${tier.quantity === 1 ? details.unit : `${details.unit}${details.unit.endsWith("²") ? "" : "s"}`}`;
  const summary = [
    ...details.groups.map((group) => `${group.label}: ${selected[group.id]}`),
    `Quantity: ${quantityLabel} (AED ${formatNumber(tier.price)})`,
  ];
  const whatsappMessage = `Hi Print Empire, I'd like an instant quote for ${details.title}.\n\n${summary.join("\n")}`;

  return (
    <article className="pd-page" aria-labelledby="pd-title">
      <div className="pd-glow" aria-hidden="true" />
      <div className="pd-inner">
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li><a href="#" onClick={(event) => { event.preventDefault(); goHome(); }}>Home</a></li>
            <li><a href="#all-products" onClick={(event) => { event.preventDefault(); showProducts({}); }}>All Products</a></li>
            <li><a href="#all-products" onClick={(event) => { event.preventDefault(); showProducts({ category: product.categoryId }); }}>{categoryLabel(product.categoryId)}</a></li>
            <li aria-current="page">{details.navName}</li>
          </ol>
        </nav>

        <div className="pd-hero">
          <Gallery views={details.gallery} />

          <div className="pd-info">
            <span className="pd-tag">{details.tag}</span>
            <h1 id="pd-title" ref={headingRef} tabIndex={-1}>{details.title}</h1>
            <p className="pd-description">{details.description}</p>

            <div className="pd-options">
              {details.groups.map((group) => (
                <OptionPills
                  key={group.id}
                  group={group}
                  value={selected[group.id]}
                  onChange={(choice) => setSelected((current) => ({ ...current, [group.id]: choice }))}
                />
              ))}

              <fieldset className="pd-option pd-tiers">
                <legend>Quantity &amp; Pricing Tier</legend>
                <div className="pd-pills" role="radiogroup" aria-label="Quantity and pricing tier">
                  {details.tiers.map((option, index) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={index === tierIndex}
                      tabIndex={index === tierIndex ? 0 : -1}
                      className={`pd-pill pd-tier ${index === tierIndex ? "is-active" : ""}`}
                      key={option.quantity}
                      onClick={() => setTierIndex(index)}
                      onKeyDown={(event) => radioKeys(event, index, details.tiers.length, setTierIndex)}
                    >
                      <span>{formatNumber(option.quantity)} {option.quantity === 1 ? details.unit : `${details.unit}${details.unit.endsWith("²") ? "" : "s"}`}</span>
                      <strong><Dirham />{formatNumber(option.price)}</strong>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="pd-price" aria-live="polite">
              <span className="pd-price-label">Estimated total</span>
              <span className="pd-price-value" key={tier.price}><Dirham className="dirham-lg" />{formatNumber(tier.price)}</span>
              <span className="pd-price-note">
                {quantityLabel} · <Dirham />{(tier.price / tier.quantity).toFixed(tier.price / tier.quantity < 10 ? 2 : 0)} per {details.unit}. Final price is confirmed after we check your artwork.
              </span>
            </div>

            <div className="pd-ctas">
              <a className="button pd-whatsapp" href={whatsappLink(whatsappMessage)} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={22} /> Instant Quote on WhatsApp
              </a>
              <div className="pd-cta-row">
                <button
                  type="button"
                  className="button pd-gradient"
                  onClick={() => openQuote({ product: product.name, quantity: String(tier.quantity), details: `${details.title}\n${summary.join("\n")}` })}
                >
                  Customize &amp; Get Quote <Icon name="arrow" />
                </button>
                <button
                  type="button"
                  className="button pd-outline"
                  onClick={() => openQuote({ product: product.name, intent: "artwork", quantity: String(tier.quantity), details: `${details.title}\n${summary.join("\n")}` })}
                >
                  <Icon name="upload" /> Upload Artwork / Design Template
                </button>
              </div>
            </div>
          </div>
        </div>

        <InfoTabs details={details} />

        <section className="pd-related" aria-labelledby="pd-related-title">
          <h2 id="pd-related-title">You may also <em>like</em></h2>
          <ul className="all-product-grid pd-related-grid">
            {relatedProducts(product.id).map((item) => (
              <li key={item.id}>
                <a className="all-product-card" href={productHref(item.id)} aria-label={`${item.name}: view details and get a quote`}>
                  <span className="all-product-visual">
                    <Photo src={item.image} alt="" sizes="(min-width: 900px) 22vw, 46vw" fallbackPosition={item.position} loading="lazy" />
                  </span>
                  <span className="all-product-info">
                    <small>{categoryLabel(item.categoryId)}</small>
                    <strong>{item.name}</strong>
                    <span>View details <Icon name="arrow" size={15} /></span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}

/** Arrow keys move between options in a radio group (WAI-ARIA pattern). */
function radioKeys(event: KeyboardEvent<HTMLButtonElement>, index: number, count: number, select: (i: number) => void) {
  const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
  if (!step) return;
  event.preventDefault();
  const next = (index + step + count) % count;
  select(next);
  const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button");
  buttons?.[next]?.focus();
}

function OptionPills({ group, value, onChange }: { group: OptionGroup; value: string; onChange: (choice: string) => void }) {
  const index = group.choices.indexOf(value);
  return (
    <fieldset className="pd-option">
      <legend>{group.label}<span className="pd-option-value">{value}</span></legend>
      <div className="pd-pills" role="radiogroup" aria-label={group.label}>
        {group.choices.map((choice, i) => (
          <button
            type="button"
            role="radio"
            aria-checked={choice === value}
            tabIndex={choice === value ? 0 : -1}
            className={`pd-pill ${choice === value ? "is-active" : ""}`}
            key={choice}
            onClick={() => onChange(choice)}
            onKeyDown={(event) => radioKeys(event, i, group.choices.length, (n) => onChange(group.choices[n]))}
          >
            {choice}
          </button>
        ))}
      </div>
      <span className="sr-only">{index + 1} of {group.choices.length}</span>
    </fieldset>
  );
}

function Gallery({ views }: { views: GalleryView[] }) {
  const [active, setActive] = useState(0);
  const view = views[active];
  return (
    <div className="pd-gallery">
      <div className="pd-main-image">
        <Photo
          key={active}
          src={view.src}
          alt={view.label}
          sizes="(min-width: 1100px) 620px, (min-width: 900px) 50vw, 94vw"
          className={view.focus ? "is-zoomed" : ""}
          style={view.focus ? { transformOrigin: view.focus } : undefined}
        />
      </div>
      <div className="pd-thumbs" role="group" aria-label="Product images">
        {views.map((item, index) => (
          <button
            type="button"
            key={item.label}
            className={`pd-thumb ${index === active ? "is-active" : ""}`}
            aria-label={`Show ${item.label}`}
            aria-pressed={index === active}
            onClick={() => setActive(index)}
          >
            <Photo
              src={item.src}
              alt=""
              sizes="120px"
              loading="lazy"
              className={item.focus ? "is-zoomed" : ""}
              style={item.focus ? { transformOrigin: item.focus } : undefined}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

const tabs = [
  { id: "specs", label: "Product Specifications" },
  { id: "payment", label: "Payment" },
  { id: "faqs", label: "FAQs & Delivery" },
] as const;

function InfoTabs({ details }: { details: ProductDetails }) {
  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("specs");
  const baseId = useId();
  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const jump = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
    if (!step && jump === null) return;
    event.preventDefault();
    const next = jump ?? (index + step + tabs.length) % tabs.length;
    setActive(tabs[next].id);
    document.getElementById(`${baseId}-tab-${tabs[next].id}`)?.focus();
  };

  return (
    <section className="pd-tabs" aria-label="Product information">
      <div className="pd-tablist" role="tablist" aria-label="Product information">
        {tabs.map((tab, index) => (
          <button
            type="button"
            role="tab"
            key={tab.id}
            id={`${baseId}-tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`${baseId}-panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            className={active === tab.id ? "is-active" : ""}
            onClick={() => setActive(tab.id)}
            onKeyDown={(event) => onKey(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="pd-panel" role="tabpanel" id={`${baseId}-panel-${active}`} aria-labelledby={`${baseId}-tab-${active}`} tabIndex={0} key={active}>
        {active === "specs" && (
          <dl className="pd-specs">
            {details.specs.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        )}

        {active === "payment" && (
          <div className="pd-payment">
            <p>Pay the way that suits you once your order and proof are confirmed.</p>
            <ul className="pd-pay-methods">
              <li><PayIcon kind="card" /><span><strong>Visa</strong><small>Credit &amp; debit cards</small></span></li>
              <li><PayIcon kind="card" /><span><strong>Mastercard</strong><small>Credit &amp; debit cards</small></span></li>
              <li><PayIcon kind="wallet" /><span><strong>Google Pay</strong><small>Pay from your phone</small></span></li>
              <li><PayIcon kind="cash" /><span><strong>Cash on Delivery</strong><small>Pay when your order arrives</small></span></li>
            </ul>
          </div>
        )}

        {active === "faqs" && (
          <div className="pd-faqs">
            {details.faqs.map((faq, index) => (
              <details key={faq.q} open={index === 0}>
                <summary>{faq.q}<Icon name="chevron" size={18} /></summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Neutral payment icons. To show the official Visa, Mastercard and Google Pay
 * acceptance marks, download them from each brand's merchant resources and swap them in here.
 */
function PayIcon({ kind }: { kind: "card" | "wallet" | "cash" }) {
  return (
    <span className="pd-pay-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {kind === "card" && <><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M2.5 9.5h19M6 15h4" /></>}
        {kind === "wallet" && <><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3M9 9.5c1.8-1.6 4.2-1.6 6 0M10.5 12c.9-.7 2.1-.7 3 0" /></>}
        {kind === "cash" && <><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v5M18 9.5v5" /></>}
      </svg>
    </span>
  );
}
