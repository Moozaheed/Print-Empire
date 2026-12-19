import { whatsappLink } from "../config";
import { trackEvent } from "../lib/analytics";
import { WhatsAppGlyph } from "./Icon";

/** Fixed chat button, bottom-right on every screen size. */
export function FloatingWhatsApp() {
  return (
    <aside aria-label="WhatsApp chat">
      <a
        className="wa-float"
        href={whatsappLink("Hi Print Empire, I'd like a quote.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp (opens in a new tab)"
        onClick={() =>
          trackEvent("whatsapp_click", {
            button_location: "floating_button",
            conversion_type: "primary_lead",
          })
        }
      >
        <span className="wa-float-pulse" aria-hidden="true" />
        <WhatsAppGlyph size={30} />
        <span className="wa-float-tooltip" role="tooltip">Chat with us</span>
      </a>
    </aside>
  );
}
