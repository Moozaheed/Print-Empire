import { Icon, type IconName } from "./Icon";
import { SectionHeading } from "./SectionHeading";

const highlights: { icon: IconName; title: string }[] = [
  { icon: "delivery", title: "Same-day delivery available" },
  { icon: "pen", title: "Free design service" },
  { icon: "file", title: "Free quote" },
  { icon: "zap", title: "Rush orders accepted" },
  { icon: "wrench", title: "Installation service available" },
  { icon: "eye", title: "Free sample shown after job confirmation" },
];

export function ServiceHighlights() {
  return (
    <section className="section highlights-section" aria-labelledby="highlights-title">
      <div className="section-inner">
        <SectionHeading centered title={<span id="highlights-title">Easy from <em>quote to delivery.</em></span>} />
        <ul className="highlight-grid">
          {highlights.map((item, index) => (
            <li className="highlight-card reveal" key={item.title} style={{ transitionDelay: `${index * 50}ms` }}>
              <span className="highlight-icon"><Icon name={item.icon} size={24} /></span>
              <h3>{item.title}</h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
