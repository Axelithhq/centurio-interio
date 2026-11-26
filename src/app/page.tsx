import Image from "next/image";
import Link from "next/link";
import SpatialPreview from "@/components/SpatialPreview";

const spaces = [
  { title: "Before & after", image: "/transformations/room1_after.jpg", href: "/revelations" },
  { title: "Interior gallery", image: "/transformations/room2_after.jpg", href: "/gallery" },
  { title: "Design portfolio", image: "/transformations/room3_after.jpg", href: "/portfolio" },
];

export default function HomePage() {
  return (
    <div className="studio-home">
      <section className="studio-hero">
        <div className="studio-hero-copy">
          <p className="studio-label">Interior design studio · Jaipur</p>
          <h1>Interiors with <em>depth.</em></h1>
          <p>Centurio Designs brings layout, light and material together to create considered interiors for homes and businesses.</p>
          <div className="studio-actions">
            <Link className="studio-button" href="/contact">Discuss your project <span aria-hidden="true">↗</span></Link>
            <Link className="studio-text-link" href="/portfolio">View portfolio <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <SpatialPreview />
      </section>
      <section className="studio-works" aria-labelledby="works-title">
        <div className="studio-section-heading">
          <h2 id="works-title">Explore the studio</h2>
          <Link className="studio-text-link" href="/services">Design services <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="studio-cards">
          {spaces.map(({ title, image, href }) => (
            <Link className="studio-card" key={href} href={href}>
              <div className="studio-card-image"><Image src={image} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 1400px) 33vw, 420px" /></div>
              <span>{title} <span aria-hidden="true">↗</span></span>
            </Link>
          ))}
        </div>
      </section>
      <section className="studio-next">
        <h2>From first sketch to furnishing.</h2>
        <Link className="studio-text-link" href="/design-process">See the design process <span aria-hidden="true">↗</span></Link>
      </section>
    </div>
  );
}
