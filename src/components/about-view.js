import Link from "next/link";
import { BRAND_METRICS, STORE_INFO } from "../lib/catalog";
import { IconArrowRight, IconMapPin, IconRotate, IconShield, IconTruck } from "./icons";
import { Breadcrumb } from "./ui";

const PILLARS = [
  {
    icon: IconShield,
    title: "Built to Outlast Seasons",
    body: "We test stitching, hinges, motors, and glazes before adding any product to the catalog. Less noise, better objects.",
  },
  {
    icon: IconTruck,
    title: "Thoughtful Fulfillment",
    body: "Every shipment leaves our Dhaka studio in recyclable kraft packaging with live tracking and reliable nationwide delivery.",
  },
  {
    icon: IconRotate,
    title: "Honest Policies",
    body: "Try pieces in your real space for 30 days. If something isn't right, exchanges and refunds are effortless.",
  },
];

export function AboutView() {
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About KINO" }]} />

      <section className="container">
        <div className="route-hero">
          <span className="hero-pill">Our Story</span>
          <h1>Modern Essentials, Independently Curated</h1>
          <p>
            KINO began with a simple filter: only carry objects that solve a daily problem cleanly,
            feel substantial in the hand, and look calmer over time.
          </p>
        </div>

        <div className="section">
          <div className="metrics-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            {BRAND_METRICS.map((metric) => (
              <div key={metric.label} className="metric-card" style={{ background: "var(--surface)" }}>
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">What Guides Us</span>
              <h2 className="section-title">Three Design Principles</h2>
            </div>
          </div>
          <div className="journal-grid">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <article key={title} className="panel-card">
                <span className="trust-icon" style={{ marginBottom: 16 }}>
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p style={{ color: "var(--ink-secondary)", fontSize: 14.5, lineHeight: 1.65 }}>{body}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="section" style={{ paddingBottom: 32 }}>
          <div className="story-band">
            <div className="story-copy">
              <span className="section-eyebrow">Flagship Studio</span>
              <h2>Visit Us in Banani, Dhaka</h2>
              <p>
                Experience our cameras, studio seating, lighting, and seasonal apparel in person.
                Our specialists are available for hands-on demos and sizing consultations.
              </p>
              <div className="hero-cta-row">
                <Link href="/shop" className="btn btn-primary">
                  Shop Catalog <IconArrowRight size={15} />
                </Link>
                <Link href="/contact" className="btn btn-outline">
                  Contact Studio
                </Link>
              </div>
            </div>
            <div className="panel-card" style={{ background: "var(--surface-muted)" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span className="contact-icon-box">
                  <IconMapPin size={18} />
                </span>
                <div>
                  <h4 style={{ marginBottom: 6 }}>KINO Dhaka Flagship</h4>
                  <p style={{ color: "var(--ink-secondary)", fontSize: 14 }}>{STORE_INFO.address}</p>
                  <p style={{ color: "var(--ink-muted)", fontSize: 13.5, marginTop: 6 }}>{STORE_INFO.hours}</p>
                  <p style={{ color: "var(--ink-muted)", fontSize: 13.5, marginTop: 4 }}>{STORE_INFO.email}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
