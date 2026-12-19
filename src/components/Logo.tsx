import printEmpireLogo from "../assets/print-empire-logo.svg";

/** Brand logo from the official Print Empire SVG (used in header and footer). */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="/" className={`wordmark ${light ? "wordmark-light" : ""}`} aria-label="Print Empire home">
      <img src={printEmpireLogo} alt="Print Empire — Design, Print, Branding" />
    </a>
  );
}
