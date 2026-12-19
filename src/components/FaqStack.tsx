import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { SectionHeading } from "./SectionHeading";

export const faqs = [
  ["What do you need to prepare a quote?", "Tell us what you need, the quantity, size, finish and your preferred delivery date. If you're unsure, share the goal and we'll help shape the specification."],
  ["Can you help with artwork?", "Yes. We can check supplied artwork, make production-ready adjustments or design your project from the beginning."],
  ["Will I approve the design before printing?", "Yes. You receive a digital proof to check and approve before anything goes into production."],
  ["Do you deliver and install?", "Delivery is available, and installation can be arranged for signage and display projects. Share your location when requesting a quote."],
  ["Can you handle repeat or bulk orders?", "Yes. We can plan bulk runs and repeat orders, with consistent specifications across every item."],
];

/**
 * Scroll-reveal FAQ: the section is taller than the screen and its content stays
 * pinned while you scroll, bringing each question into focus and opening its
 * answer one at a time. Clicking a question jumps to it.
 */
export function FaqStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      if (travel <= 0) return;
      const progress = Math.min(Math.max(-rect.top / travel, 0), 0.9999);
      setActive(Math.floor(progress * faqs.length));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const focus = (index: number) => {
    const el = sectionRef.current;
    if (el) {
      const travel = el.offsetHeight - window.innerHeight;
      if (travel > 0) {
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + ((index + 0.5) / faqs.length) * travel, behavior: "smooth" });
      }
    }
    setActive(index);
  };

  return (
    <section className="faq-section faq-scroll" ref={sectionRef} style={{ ["--faq-count" as string]: faqs.length }}>
      <div className="faq-sticky">
        <div className="section-inner faq-grid">
          <div className="faq-intro">
            <SectionHeading kicker="Questions, answered" title={<>Good to know <em>before we begin.</em></>} copy="Can't find what you need? Send us a message and we'll point you in the right direction." />
            <a href="/contact" className="text-link">Ask us anything <Icon name="arrow" /></a>
            <div className="faq-progress" aria-hidden="true">
              {faqs.map((_, index) => <span key={index} className={index <= active ? "on" : ""} />)}
            </div>
          </div>
          <ol className="faq-stack">
            {faqs.map(([question, answer], index) => {
              const state = index === active ? "is-active" : index < active ? "is-past" : "is-next";
              return (
                <li className={`faq-card ${state}`} key={question}>
                  <button onClick={() => focus(index)} aria-expanded={index === active}>
                    <span>{question}</span><Icon name="chevron" />
                  </button>
                  <div className="faq-card-answer"><p>{answer}</p></div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
