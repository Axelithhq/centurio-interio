import Link from "next/link";
import BusinessDetails from "@/components/BusinessDetails";
import { businessInfo } from "@/lib/data";

const links = [
  ["/design-process", "Design process"], ["/gallery", "Gallery"], ["/revelations", "Before & after"],
  ["/testimonials", "Testimonials"], ["/faq", "FAQ"], ["/privacy", "Privacy"], ["/terms", "Terms"],
];

export default function Footer() {
  return (
    <footer className="studio-footer">
      <div className="studio-footer-inner">
        <div>
          <Link href="/" className="studio-footer-brand">Centurio Designs</Link>
          <p>Interior design studio in Jaipur</p>
          <a href={"tel:" + businessInfo.phone.replace(/\s/g, "")}>{businessInfo.phoneDisplay}</a>
          <a href={"mailto:" + businessInfo.email}>{businessInfo.email}</a>
        </div>
        <nav aria-label="Footer navigation">
          {links.map(([href, label]) => <Link href={href} key={href}>{label}</Link>)}
        </nav>
        <BusinessDetails />
      </div>
    </footer>
  );
}
