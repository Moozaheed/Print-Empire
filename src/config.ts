// Site-wide settings. Edit these values instead of searching through components.

/**
 * Business contact details used across the site (footer, quote form, WhatsApp, call buttons).
 * Replace every value before going live. Values in [brackets] are shown to visitors as-is.
 */
export const CONTACT = {
  /** Country code + number, digits only (no +, spaces or dashes). Example for Bangladesh: "8801712345678". */
  whatsappNumber: "8801000000000",
  /** Shown in the footer next to the WhatsApp icon. */
  whatsappDisplay: "[WhatsApp number]",
  /** Phone number used by the Call buttons, in international format, e.g. "+8801712345678". */
  phone: "+8801000000000",
  phoneDisplay: "[Phone number]",
  email: "hello@printempire.example",
  emailDisplay: "[Email address]",
  address: "[Business address]",
  hours: "[Opening hours]",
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
