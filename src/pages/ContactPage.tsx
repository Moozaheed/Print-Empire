import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "../components/Icon";
import { Photo } from "../components/Photo";
import { CONTACT, CONTACT_FORM_ENDPOINT, emailLink, phoneLink, whatsappLink } from "../config";
import { categories } from "../data/catalog";
import { trackEvent } from "../lib/analytics";
import { photo } from "../lib/images";

// Team / studio photo. Swap the key for a real photo of the Print Empire team when you have one
// (add <key>-480.webp and <key>-960.webp to src/assets/img).
const STUDIO_PHOTO = photo("indoor");

const stats = [
  { value: "12+", label: "Years Experience" },
  { value: "15k+", label: "Happy Clients" },
  { value: "24-Hour", label: "Production Capacity" },
  { value: "100%", label: "Quality Guaranteed" },
];

export function ContactPage() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <article className="pd-page ct-page" aria-labelledby="ct-title">
      <div className="pd-inner">
        <header className="ct-hero">
          <span className="pd-tag">About &amp; Contact</span>
          <h1 id="ct-title" ref={headingRef} tabIndex={-1}>
            Behind the prints. Let’s <em>make yours happen.</em>
          </h1>
        </header>

        <div className="ct-split">
          <section className="ct-story" aria-labelledby="ct-story-title">
            <h2 id="ct-story-title">Our story &amp; mission</h2>
            <p>
              Print Empire started with a simple belief: a brand should look as good on paper, fabric and steel as it does on screen.
              Today our studio designs, prints and builds everything from business cards to shopfront signage under one roof.
            </p>
            <p>
              We run our own production line, so we control the colour, the materials and the deadline. Every job gets a proof,
              a press check and a final quality inspection before it leaves us, whether it's 50 cards or a full fleet of vehicle graphics.
            </p>
            <dl className="ct-stats">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt>{stat.label}</dt>
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>
            <div className="ct-photo">
              <Photo src={STUDIO_PHOTO} alt="A branded office reception from the Print Empire portfolio" sizes="(min-width: 900px) 46vw, 92vw" loading="lazy" />
            </div>
          </section>

          <ContactForm />
        </div>

        <section className="ct-reach" aria-labelledby="ct-reach-title">
          <h2 id="ct-reach-title">Reach us <em>directly</em></h2>
          <ul className="ct-cards">
            <li className="ct-card">
              <span className="ct-card-icon"><Icon name="pin" size={22} /></span>
              <h3>Office</h3>
              <address>{CONTACT.address}</address>
              <a className="ct-link" href={CONTACT.mapUrl} target="_blank" rel="noopener noreferrer">View on Map <Icon name="arrow" size={15} /></a>
            </li>
            <li className="ct-card">
              <span className="ct-card-icon"><Icon name="phone" size={22} /></span>
              <h3>Call &amp; Email</h3>
              <a className="ct-contact-line" href={phoneLink} onClick={() => trackEvent("phone_click", { button_location: "contact_page", conversion_type: "primary_lead" })}>{CONTACT.phoneDisplay}</a>
              <a className="ct-contact-line" href={emailLink()} onClick={() => trackEvent("email_click", { button_location: "contact_page", conversion_type: "primary_lead" })}>{CONTACT.emailDisplay}</a>
              <a className="ct-contact-line" href={`mailto:${CONTACT.supportEmail}`} onClick={() => trackEvent("email_click", { button_location: "contact_page_support", conversion_type: "primary_lead" })}>{CONTACT.supportEmail}</a>
            </li>
            <li className="ct-card">
              <span className="ct-card-icon"><Icon name="clock" size={22} /></span>
              <h3>Production Hours</h3>
              <dl className="ct-hours">
                {CONTACT.hours.map((line) => (
                  <div key={line.days}><dt>{line.days}</dt><dd>{line.time}</dd></div>
                ))}
              </dl>
            </li>
            <li className="ct-card ct-map-card">
              <a href={CONTACT.mapUrl} target="_blank" rel="noopener noreferrer" aria-label="Open our location in Google Maps (opens in a new tab)">
                <MapArt />
                <span className="ct-map-label"><Icon name="map" size={16} /> Naif, Deira, Dubai, UAE</span>
              </a>
            </li>
          </ul>
        </section>
      </div>
    </article>
  );
}

type Fields = { name: string; company: string; email: string; phone: string; service: string; details: string };
type Errors = Partial<Record<keyof Fields, string>>;

const empty: Fields = { name: "", company: "", email: "", phone: "", service: "", details: "" };

function validate(fields: Fields): Errors {
  const errors: Errors = {};
  if (!fields.name.trim()) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.trim())) errors.email = "Please enter a valid email address.";
  if (!/^[+\d][\d\s()-]{6,}$/.test(fields.phone.trim())) errors.phone = "Please enter a phone number with country code.";
  if (!fields.service) errors.service = "Please choose a service.";
  if (fields.details.trim().length < 10) errors.details = "Please tell us a little about your project.";
  return errors;
}

function compose(fields: Fields) {
  const lines = [
    "Hi Print Empire,",
    "",
    fields.details.trim(),
    "",
    `Name: ${fields.name.trim()}`,
    ...(fields.company.trim() ? [`Company: ${fields.company.trim()}`] : []),
    `Email: ${fields.email.trim()}`,
    `Phone: ${fields.phone.trim()}`,
    `Service: ${fields.service}`,
  ];
  return lines.join("\n");
}

function ContactForm() {
  const [fields, setFields] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "drafted" | "failed">("idle");
  const statusRef = useRef<HTMLDivElement>(null);

  const set = (key: keyof Fields, value: string) => {
    setFields((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  useEffect(() => {
    if (status === "sent" || status === "drafted") statusRef.current?.focus();
  }, [status]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { document.getElementById(`ct-${first}`)?.focus(); return; }

    const message = compose(fields);
    if (CONTACT_FORM_ENDPOINT) {
      setStatus("sending");
      try {
        const response = await fetch(CONTACT_FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...fields, message }),
        });
        if (response.ok) {
          trackEvent("form_submit", {
            form_name: "contact_form",
            form_channel: "endpoint",
            service_name: fields.service,
            conversion_type: "primary_lead",
          });
        }
        setStatus(response.ok ? "sent" : "failed");
      } catch {
        setStatus("failed");
      }
      return;
    }
    trackEvent("form_submit", {
      form_name: "contact_form",
      form_channel: "email",
      service_name: fields.service,
      conversion_type: "primary_lead",
    });
    window.location.href = emailLink(`Website enquiry: ${fields.service}`, message);
    setStatus("drafted");
  };

  const field = (key: keyof Fields) => ({
    id: `ct-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `ct-${key}-error` : undefined,
  });
  const error = (key: keyof Fields) => errors[key] && <span className="field-error" id={`ct-${key}-error`}>{errors[key]}</span>;

  if (status === "sent" || status === "drafted") {
    return (
      <section className="ct-form-card ct-done" aria-labelledby="ct-done-title">
        <div ref={statusRef} tabIndex={-1} role="status" className="ct-done-inner">
          <span className="ct-done-icon"><Icon name="check" size={30} /></span>
          <h2 id="ct-done-title">{status === "sent" ? "Message sent" : "Almost there"}</h2>
          <p>
            {status === "sent"
              ? `Thanks, ${fields.name.trim().split(" ")[0]}. We've received your message and will reply to ${fields.email.trim()} within one working day.`
              : `Thanks, ${fields.name.trim().split(" ")[0]}. Your email app has opened with your message filled in. Press send there and we'll reply within one working day.`}
          </p>
          {status === "drafted" && (
            <a
              className="button pd-whatsapp ct-done-whatsapp"
              href={whatsappLink(compose(fields))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("whatsapp_click", {
                  button_location: "contact_page_done",
                  service_name: fields.service,
                  conversion_type: "primary_lead",
                })
              }
            >
              <Icon name="whatsapp" /> Or send it on WhatsApp
            </a>
          )}
          <button type="button" className="button pd-outline" onClick={() => { setFields(empty); setStatus("idle"); }}>Send another message</button>
        </div>
      </section>
    );
  }

  return (
    <section className="ct-form-card" aria-labelledby="ct-form-title">
      <h2 id="ct-form-title">Get in touch</h2>
      <p className="ct-form-intro">Tell us what you're planning. We reply within one working day.</p>
      <form onSubmit={submit} noValidate>
        <div className="ct-grid">
          <label className="ct-field">
            <span>Full Name *</span>
            <input {...field("name")} autoComplete="name" value={fields.name} onChange={(e) => set("name", e.target.value)} />
            {error("name")}
          </label>
          <label className="ct-field">
            <span>Company <small>(Optional)</small></span>
            <input {...field("company")} autoComplete="organization" value={fields.company} onChange={(e) => set("company", e.target.value)} />
          </label>
          <label className="ct-field">
            <span>Email Address *</span>
            <input {...field("email")} type="email" autoComplete="email" inputMode="email" value={fields.email} onChange={(e) => set("email", e.target.value)} />
            {error("email")}
          </label>
          <label className="ct-field">
            <span>Phone Number *</span>
            <input {...field("phone")} type="tel" autoComplete="tel" inputMode="tel" placeholder="+971" value={fields.phone} onChange={(e) => set("phone", e.target.value)} />
            {error("phone")}
          </label>
          <label className="ct-field ct-wide">
            <span>Service Needed *</span>
            <span className="ct-select">
              <select {...field("service")} value={fields.service} onChange={(e) => set("service", e.target.value)}>
                <option value="" disabled>Choose a service</option>
                {categories.map((category) => <option key={category.id} value={category.label}>{category.label}</option>)}
              </select>
              <Icon name="chevron" size={18} />
            </span>
            {error("service")}
          </label>
          <label className="ct-field ct-wide">
            <span>Project Details *</span>
            <textarea {...field("details")} rows={5} placeholder="What do you need, how many, and by when?" value={fields.details} onChange={(e) => set("details", e.target.value)} />
            {error("details")}
          </label>
        </div>
        {status === "failed" && (
          <p className="field-error ct-failed" role="alert">
            Sorry, your message couldn't be sent. Please try again, or email us at {CONTACT.emailDisplay}.
          </p>
        )}
        <button type="submit" className="button pd-gradient ct-submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : <>Send Message <Icon name="arrow" /></>}
        </button>
      </form>
    </section>
  );
}

/** Stylised dark-mode map: drawn, not a real map tile. */
function MapArt() {
  return (
    <svg className="ct-map" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="ct-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#e93672" stopOpacity=".55" />
          <stop offset="1" stopColor="#e93672" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ct-water" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#1b1035" />
          <stop offset="1" stopColor="#2a1450" />
        </linearGradient>
      </defs>
      <rect width="320" height="240" fill="#120a1d" />
      <path d="M0 170 C60 150 90 190 150 178 S250 150 320 168 V240 H0Z" fill="url(#ct-water)" />
      <g stroke="#2b1d3f" strokeWidth="1">
        {Array.from({ length: 9 }, (_, i) => <path key={`v${i}`} d={`M${i * 40 + 10} 0 V240`} />)}
        {Array.from({ length: 7 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 36 + 12} H320`} />)}
      </g>
      <g fill="none" strokeLinecap="round">
        <path d="M-10 120 C80 112 140 140 330 96" stroke="#3d2a58" strokeWidth="9" />
        <path d="M-10 120 C80 112 140 140 330 96" stroke="#55407a" strokeWidth="2" strokeDasharray="6 8" />
        <path d="M120 -10 C130 60 150 120 140 250" stroke="#3d2a58" strokeWidth="6" />
        <path d="M240 -10 L215 250" stroke="#33244c" strokeWidth="4" />
      </g>
      <g fill="#1d1230">
        <rect x="30" y="30" width="54" height="40" rx="4" /><rect x="180" y="22" width="44" height="52" rx="4" />
        <rect x="250" y="122" width="48" height="30" rx="4" /><rect x="40" y="132" width="44" height="22" rx="4" />
      </g>
      <circle cx="166" cy="112" r="46" fill="url(#ct-glow)" className="ct-map-pulse" />
      <path d="M166 120 c0 0 -16 -14 -16 -26 a16 16 0 0 1 32 0 c0 12 -16 26 -16 26Z" fill="#e93672" stroke="#ff8ab3" strokeWidth="1.5" />
      <circle cx="166" cy="94" r="6" fill="#120a1d" />
    </svg>
  );
}
