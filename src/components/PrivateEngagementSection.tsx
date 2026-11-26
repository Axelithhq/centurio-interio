"use client";

import { useState, type FormEvent } from "react";
import BusinessDetails from "@/components/BusinessDetails";
import { businessInfo } from "@/lib/data";

export default function PrivateEngagementSection() {
  const [message, setMessage] = useState("");

  function prepareEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const details = ["Name", "Email", "Phone", "Project type", "Project location", "Project brief"]
      .map((label) => label + ": " + String(fields.get(label) ?? "").trim());
    setMessage(["Hello Centurio Designs, I would like to discuss a project.", ...details].join("\n"));
  }

  return (
    <section id="contact" className="studio-contact-grid" aria-label="Project enquiry">
      <form className="studio-form" onSubmit={prepareEnquiry} onChange={() => setMessage("")}>
        <h2>Tell us about your project</h2>
        <div className="studio-fields">
          <label>Name<input name="Name" autoComplete="name" required maxLength={100} /></label>
          <label>Email<input name="Email" type="email" autoComplete="email" required maxLength={150} /></label>
          <label>Phone <small>(optional)</small><input name="Phone" type="tel" autoComplete="tel" maxLength={30} /></label>
          <label>Project type<select name="Project type"><option>Residential</option><option>Commercial</option><option>Other</option></select></label>
          <label className="studio-field-wide">Project location<input name="Project location" required maxLength={150} /></label>
          <label className="studio-field-wide">Project brief<textarea name="Project brief" required rows={4} maxLength={1000} /></label>
        </div>
        <button type="submit" className="studio-button">Prepare enquiry <span aria-hidden="true">↗</span></button>
        <div aria-live="polite">
          {message && (
            <div className="studio-enquiry-ready">
              <p>Your draft is ready. Choose how to send it.</p>
              <div className="studio-actions">
                <a className="studio-text-link" href={businessInfo.social.whatsapp + "?text=" + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">Open WhatsApp ↗</a>
                <a className="studio-text-link" href={"mailto:" + businessInfo.email + "?subject=Interior%20design%20enquiry&body=" + encodeURIComponent(message)}>Open email ↗</a>
              </div>
            </div>
          )}
        </div>
      </form>
      <aside className="studio-contact-info">
        <h2>Contact the studio</h2>
        <a href={"tel:" + businessInfo.phone.replace(/\s/g, "")}>{businessInfo.phoneDisplay}</a>
        <a href={"mailto:" + businessInfo.email}>{businessInfo.email}</a>
        <BusinessDetails />
      </aside>
    </section>
  );
}
