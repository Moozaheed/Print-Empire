import type { ReactNode } from "react";

export function SectionHeading({ kicker, title, copy, centered = false }: { kicker?: string; title: ReactNode; copy?: string; centered?: boolean }) {
  return (
    <div className={`section-heading reveal ${centered ? "centered" : ""}`}>
      {kicker && <span className="eyebrow">{kicker}</span>}
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  );
}
