// Site-wide settings. Edit these values instead of searching through components.

/**
 * Business contact details used across the site (footer, quote form, WhatsApp, call buttons).
 * Replace every value before going live. Values in [brackets] are shown to visitors as-is.
 */
export const CONTACT = {
  /** Country code + number, digits only (no +, spaces or dashes). Example for Bangladesh: "8801712345678". */
  whatsappNumber: "971562277658",
  /** Shown in the footer next to the WhatsApp icon. */
  whatsappDisplay: "+971 56 227 7658",
  /** Phone number used by the Call buttons, in international format, e.g. "+8801712345678". */
  phone: "+971562277658",
  phoneDisplay: "+971 56 227 7658",
  email: "info.printempireuae@gmail.com",
  emailDisplay: "info.printempireuae@gmail.com",
  /** Second address shown on the Contact page. */
  supportEmail: "support@printempire.ae",
  address: "128 Print Empire Plaza, Suite 400, Dubai, UAE 10001",
  /** Opens in Google Maps. Replace with your Google Maps share link for an exact pin. */
  mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("128 Print Empire Plaza, Suite 400, Dubai, UAE"),
  /** SAMPLE hours: confirm before going live. Shown on the Contact page and in the footer. */
  hours: [
    { days: "Monday – Friday", time: "9:00 AM – 7:00 PM" },
    { days: "Saturday", time: "10:00 AM – 4:00 PM" },
    { days: "Sunday", time: "Closed" },
  ],
};

/**
 * Where the Contact page form sends messages.
 * Leave empty to open the visitor's email app with the message filled in.
 * To receive messages directly, create a free form endpoint (e.g. Formspree, Getform)
 * and paste its URL here; the form then POSTs JSON to it.
 */
export const CONTACT_FORM_ENDPOINT = "";

/** Company credited in the footer. Opens in a new tab. */
export const COMPANY = {
  name: "Craftsmen IT",
  url: "https://craftsmenit.com/",
};

/** Kept for backwards compatibility with older components. */
export const WHATSAPP_NUMBER = CONTACT.whatsappNumber;

export const whatsappLink = (message?: string) =>
  `https://wa.me/${CONTACT.whatsappNumber}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

export const phoneLink = `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`;

export const emailLink = (subject?: string, body?: string) => {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${CONTACT.email}${query ? `?${query}` : ""}`;
};

/** Hero slideshow timing (ms). */
export const HERO_AUTOPLAY_MS = 4000;

/**
 * Shows the "Upload" control in the Our Past Work gallery.
 * Uploaded files are saved in the visitor's own browser (IndexedDB) until a backend is connected,
 * so keep this false on the live site unless only staff can see it.
 */
export const GALLERY_UPLOAD_ENABLED = false;
