import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "../components/Icon";
import { Photo } from "../components/Photo";
import { whatsappLink } from "../config";
import { categoryLabel, getProductDetails, relatedProducts, type GalleryView, type ProductDetails } from "../data/productDetails";
import { reviewsFor } from "../data/reviews";
import { trackEvent, trackProductView } from "../lib/analytics";
import { ALL_PRODUCTS_HREF, allProductsHref, productHref } from "../lib/router";
import { useMediaQuery } from "../lib/useMediaQuery";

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
      <a className="button button-pink" href={ALL_PRODUCTS_HREF}>See all products <Icon name="arrow" /></a>
    </section>
  );
}

function ProductView({ details }: { details: ProductDetails }) {
  const { product } = details;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reviews = useMemo(() => reviewsFor(product.id), [product.id]);
  const averageRating = (
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  ).toFixed(1);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    trackProductView(product.id, product.name, product.categoryId);
  }, [product.id, product.name, product.categoryId]);

  const isDesktop = useMediaQuery("(min-width: 900px)");
  const whatsappMessage = `Hi Print Empire, I'd like a quote for ${details.title}.`;

  return (
    <article className="pd-page pd-product" aria-labelledby="pd-title">
      <div className="pd-glow" aria-hidden="true" />
      <div className="pd-inner">
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li><a href={ALL_PRODUCTS_HREF}>All Products</a></li>
            <li><a href={allProductsHref(product.categoryId)}>{categoryLabel(product.categoryId)}</a></li>
            <li aria-current="page">{details.navName}</li>
          </ol>
        </nav>

        <div className="pd-hero">
          <Gallery views={details.gallery} />

          <div className="pd-info">
            <h1 id="pd-title" ref={headingRef} tabIndex={-1}>{details.title}</h1>
            <div className="pd-rating-summary" aria-label={`Rated ${averageRating} out of 5 from ${reviews.length} reviews`}>
              <span className="pd-rating-stars" aria-hidden="true">★★★★★</span>
              <strong>{averageRating}</strong>
              <span>({reviews.length} reviews)</span>
            </div>
            <p className="pd-description">{details.description}</p>

            {/* Desktop: dropdowns sit in this column with the WhatsApp button below them.
                Phones and tablets: button first, dropdowns further down the page. */}
            {isDesktop && <InfoAccordion details={details} />}
            <div className="pd-ctas">
              <a
                className="button pd-whatsapp"
                href={whatsappLink(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    button_location: "product_page",
                    product_name: product.name,
                    category_id: product.categoryId,
                    conversion_type: "primary_lead",
                  })
                }
              >
                <Icon name="whatsapp" size={22} /> Instant Quote on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="pd-lower">
        <div className="pd-inner">
          {!isDesktop && <InfoAccordion details={details} />}

          <section className="pd-related" aria-labelledby="pd-related-title">
            <h2 id="pd-related-title">You may also like</h2>
            <ul className="all-product-grid pd-related-grid">
              {relatedProducts(product.id).map((item) => (
                <li key={item.id}>
                  <a
                    className="all-product-card"
                    href={productHref(item.id)}
                    onClick={() =>
                      trackEvent("product_click", {
                        product_id: item.id,
                        product_name: item.name,
                        category_id: item.categoryId,
                        list_location: "product_related",
                        conversion_type: "secondary_engagement",
                      })
                    }
                  >
                    <span className="all-product-visual">
                      <Photo src={item.image} alt={`${item.name} — Print Empire Dubai`} sizes="(min-width: 900px) 22vw, 46vw" fallbackPosition={item.position} loading="lazy" />
                    </span>
                    <span className="all-product-info">
                      <strong>{item.name}</strong>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </article>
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

type PanelId = "specs" | "review" | "faqs";

const paymentFaq = {
  q: "How can I pay?",
  a: "Once your order and proof are confirmed you can pay by Visa or Mastercard (credit or debit), Google Pay, or cash on delivery.",
};

/** Product Specifications, Review, and FAQs & Delivery as rows that open and close independently. */
function InfoAccordion({ details }: { details: ProductDetails }) {
  const [open, setOpen] = useState<Record<PanelId, boolean>>({ specs: false, review: false, faqs: false });
  const baseId = useId();
  const reviews = reviewsFor(details.product.id);
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;
  const faqs = [...details.faqs, paymentFaq];

  const rows: { id: PanelId; title: string; meta: string; body: ReactNode }[] = [
    {
      id: "specs",
      title: "Product Specifications",
      meta: "Artwork, files and production time",
      body: (
        <dl className="pd-specs">
          {details.specs.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      ),
    },
    {
      id: "review",
      title: "Review",
      meta: reviews.length ? `${average.toFixed(1)} out of 5 · ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}` : "No reviews yet",
      body: reviews.length ? (
        <ul className="pd-reviews">
          {reviews.map((review) => (
            <li key={`${review.name}-${review.text.slice(0, 20)}`}>
              <div className="pd-review-head">
                <Stars rating={review.rating} />
                <strong>{review.name}</strong>
                {review.company && <span>{review.company}</span>}
                {review.date && <time>{review.date}</time>}
              </div>
              <p>{review.text}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="pd-reviews-empty">
          <p>No one has reviewed {details.navName.toLowerCase()} here yet. Ordered from us before? We'd love to hear how it went.</p>
          <a className="pd-text-link" href={whatsappLink(`Hi Print Empire, here's my feedback on ${details.title}: `)} target="_blank" rel="noopener noreferrer">
            Share your feedback on WhatsApp <Icon name="arrow" size={15} />
          </a>
        </div>
      ),
    },
    {
      id: "faqs",
      title: "FAQs & Delivery",
      meta: "Ordering, proofs, delivery and payment",
      body: (
        <dl className="pd-faq-list">
          {faqs.map((faq) => (
            <div key={faq.q}><dt>{faq.q}</dt><dd>{faq.a}</dd></div>
          ))}
        </dl>
      ),
    },
  ];

  return (
    <section className="pd-accordion" aria-label="Product information">
      {rows.map((row) => {
        const isOpen = open[row.id];
        return (
          <div className={`pd-acc-item ${isOpen ? "is-open" : ""}`} key={row.id}>
            <h2 className="pd-acc-heading">
              <button
                type="button"
                id={`${baseId}-${row.id}-button`}
                aria-expanded={isOpen}
                aria-controls={`${baseId}-${row.id}-panel`}
                onClick={() => setOpen((current) => ({ ...current, [row.id]: !current[row.id] }))}
              >
                <span className="pd-acc-title">{row.title}<small>{row.meta}</small></span>
                <span className="pd-acc-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
                </span>
              </button>
            </h2>
            <div className="pd-acc-panel" id={`${baseId}-${row.id}-panel`} role="region" aria-labelledby={`${baseId}-${row.id}-button`} inert={!isOpen}>
              <div className="pd-acc-body">{row.body}</div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

function Stars({ rating }: { rating: number }) {
  const rounded = Math.round(Math.max(0, Math.min(5, rating)));
  return (
    <span className="pd-stars" role="img" aria-label={`${rounded} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" aria-hidden="true" className={i < rounded ? "is-on" : ""}>
          <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z" />
        </svg>
      ))}
    </span>
  );
}
