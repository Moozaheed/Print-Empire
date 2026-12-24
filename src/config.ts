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
  address: "Naif, Deira, Dubai, UAE",
  /** Opens the exact office pin in Google Maps (25°16'24.5"N 55°18'54.2"E). */
  mapUrl: "https://www.google.com/maps/place/25%C2%B016'24.5%22N+55%C2%B018'54.2%22E/",
  /** Shown in the footer. */
  hours: [
    { days: "Online Order", time: "24/7" },
  ],
  instagramUrl: "https://www.instagram.com/printempire.ae/",
  facebookUrl: "https://www.facebook.com/profile.php?id=61597677984347",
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
export const HERO_AUTOPLAY_MS = 3200;

/**
 * Shows the "Upload" control in the Our Past Work gallery.
 * Uploaded files are saved in the visitor's own browser (IndexedDB) until a backend is connected,
 * so keep this false on the live site unless only staff can see it.
 */
export const GALLERY_UPLOAD_ENABLED = false;

/** Shows the "Completed Our Previous Work" gallery on the home page and "Past Work" in the menu. Hidden at the client's request. */
export const SHOW_PAST_WORK = false;
