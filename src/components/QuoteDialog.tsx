import { useState, type FormEvent } from "react";
import { CONTACT, emailLink, whatsappLink } from "../config";
import { products } from "../data/catalog";
import { trackEvent } from "../lib/analytics";
import type { QuoteRequest } from "../lib/siteActions";
import { Icon } from "./Icon";
import { Modal } from "./Modal";

const titles = {
  quote: { kicker: "Free quote", title: "Tell us about your project", note: "We reply with a confirmed price, usually the same day." },
  artwork: { kicker: "Ready when you are", title: "Send us your artwork", note: "Share the details here, then attach your files in the WhatsApp chat or email that opens." },
  bulk: { kicker: "More volume, less friction", title: "Plan a bulk order", note: "Tell us what you need across the campaign and we'll put together a combined quote." },
};

type Fields = { name: string; phone: string; product: string; quantity: string; date: string; details: string; artwork: boolean };
type Errors = Partial<Record<keyof Fields, string>>;

function validate(fields: Fields): Errors {
  const errors: Errors = {};
  if (!fields.name.trim()) errors.name = "Please enter your name.";
  if (!/^[+\d][\d\s()-]{6,}$/.test(fields.phone.trim())) errors.phone = "Please enter a phone or WhatsApp number.";
  if (!fields.product) errors.product = "Please choose a product.";
  return errors;
}

function compose(fields: Fields, intent: keyof typeof titles) {
  const opening = intent === "bulk" ? "Hi Print Empire, I'd like to discuss a bulk order."
    : intent === "artwork" ? "Hi Print Empire, I'd like to send artwork for a quote."
    : "Hi Print Empire, I'd like a quote.";
  const details = [
    `Name: ${fields.name.trim()}`,
    `Phone: ${fields.phone.trim()}`,
    `Product: ${fields.product}`,
    fields.quantity.trim() ? `Quantity: ${fields.quantity.trim()}` : "",
    fields.date ? `Needed by: ${fields.date}` : "",
    `Artwork ready: ${fields.artwork ? "Yes" : "Not yet"}`,
    fields.details.trim() ? `Details: ${fields.details.trim()}` : "",
  ].filter(Boolean);
  return `${opening}\n\n${details.join("\n")}`;
}

export function QuoteDialog({ request, onClose }: { request: QuoteRequest | null; onClose: () => void }) {
  return (
    <Modal open={request !== null} onClose={onClose} labelledBy="quote-title" className="quote-modal">
      {request && <QuoteForm request={request} key={JSON.stringify(request)} onClose={onClose} />}
    </Modal>
  );
}

function QuoteForm({ request, onClose }: { request: QuoteRequest; onClose: () => void }) {
  const intent = request.intent ?? "quote";
  const copy = titles[intent];
  const [fields, setFields] = useState<Fields>({
    name: "", phone: "", quantity: request.quantity ?? "", date: "", details: request.details ?? "",
    product: request.product ?? (intent === "bulk" ? "Multiple products" : ""),
    artwork: intent === "artwork",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<"whatsapp" | "email" | null>(null);

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = (channel: "whatsapp" | "email") => (event?: FormEvent) => {
    event?.preventDefault();
    const found = validate(fields);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      document.getElementById(`quote-${firstInvalid}`)?.focus();
      return;
    }
    const message = compose(fields, intent);
    if (channel === "whatsapp") {
      trackEvent("whatsapp_click", {
        button_location: "quote_dialog_submit",
        product_name: fields.product,
        conversion_type: "primary_lead",
      });
      window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
    } else {
      trackEvent("email_click", {
        button_location: "quote_dialog_submit",
        product_name: fields.product,
        conversion_type: "primary_lead",
      });
      window.location.href = emailLink(`Quote request: ${fields.product}`, message);
    }
    trackEvent("form_submit", {
      form_name: "quote_dialog",
      form_channel: channel,
      product_name: fields.product,
      intent,
      conversion_type: "primary_lead",
    });
    setSent(channel);
  };

  if (sent) {
    return (
      <div className="quote-sent" role="status">
        <span className="quote-sent-icon"><Icon name="check" size={30} /></span>
        <h2 id="quote-title">Your request is ready to send</h2>
        <p>
          {sent === "whatsapp" ? "We've opened WhatsApp with your details filled in. Press send there and we'll reply shortly." : `Your email app should now be open with your details filled in. If it didn't open, email us at ${CONTACT.emailDisplay}.`}
          {fields.artwork && " Remember to attach your artwork files."}
        </p>
        <div className="quote-actions">
          <button type="button" className="button button-dark" onClick={onClose}>Done</button>
          <button type="button" className="button button-outline" onClick={() => setSent(null)}>Edit details</button>
        </div>
      </div>
    );
  }

  const field = (key: keyof Fields) => ({
    id: `quote-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `quote-${key}-error` : undefined,
  });
  const error = (key: keyof Fields) => errors[key] && <span className="field-error" id={`quote-${key}-error`}>{errors[key]}</span>;

  return (
    <form className="quote-form" onSubmit={submit("whatsapp")} noValidate>
      <header className="quote-head">
        <span className="eyebrow">{copy.kicker}</span>
        <h2 id="quote-title">{copy.title}</h2>
        <p>{copy.note}</p>
      </header>

      <div className="form-grid">
        <label className="field">
          <span>Your name *</span>
          <input {...field("name")} autoComplete="name" value={fields.name} onChange={(e) => set("name", e.target.value)} />
          {error("name")}
        </label>
        <label className="field">
          <span>Phone or WhatsApp *</span>
          <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" value={fields.phone} onChange={(e) => set("phone", e.target.value)} />
          {error("phone")}
        </label>
        <label className="field field-wide">
          <span>Product *</span>
          <select {...field("product")} value={fields.product} onChange={(e) => set("product", e.target.value)}>
            <option value="" disabled>Choose a product</option>
            {products.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
            <option value="Multiple products">Multiple products</option>
            <option value="Something else">Something else</option>
          </select>
          {error("product")}
        </label>
        <label className="field">
          <span>Quantity</span>
          <input {...field("quantity")} inputMode="numeric" placeholder="e.g. 500" value={fields.quantity} onChange={(e) => set("quantity", e.target.value)} />
        </label>
        <label className="field">
          <span>Needed by</span>
          <input {...field("date")} type="date" min={new Date().toISOString().slice(0, 10)} value={fields.date} onChange={(e) => set("date", e.target.value)} />
        </label>
        <label className="field field-wide">
          <span>Project details</span>
          <textarea {...field("details")} rows={3} placeholder="Size, finish, colours, delivery location…" value={fields.details} onChange={(e) => set("details", e.target.value)} />
        </label>
        <label className="check field-wide">
          <input type="checkbox" checked={fields.artwork} onChange={(e) => set("artwork", e.target.checked)} />
          <span>I already have artwork ready</span>
        </label>
      </div>

      <div className="quote-actions">
        <button type="submit" className="button button-whatsapp"><Icon name="whatsapp" /> Send on WhatsApp</button>
        <button type="button" className="button button-outline" onClick={submit("email")}><Icon name="quote" /> Send by email</button>
      </div>
    </form>
  );
}
