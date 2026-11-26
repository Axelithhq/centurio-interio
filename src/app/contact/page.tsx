import type { Metadata } from "next";
import PrivateEngagementSection from "@/components/PrivateEngagementSection";

export const metadata: Metadata = {
  title: "Contact | Centurio Designs",
  description: "Contact Centurio Designs in Jaipur to discuss a residential or commercial interior design project.",
};

export default function ContactPage() {
  return (
    <div className="studio-contact">
      <div className="studio-contact-intro">
        <p className="studio-label">Centurio Designs · Jaipur</p>
        <h1>Let’s talk interiors.</h1>
        <p>Tell us where you are in the process and what you’d like to create.</p>
      </div>
      <PrivateEngagementSection />
    </div>
  );
}
