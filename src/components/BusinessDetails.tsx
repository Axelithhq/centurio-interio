import { businessInfo } from "@/lib/data";

export default function BusinessDetails() {
  return (
    <div className="studio-business">
      <p className="studio-label">GST registration details</p>
      <strong>{businessInfo.tradeName}</strong>
      <p>GSTIN <span>{businessInfo.gstin}</span></p>
      <address>{businessInfo.address.full}</address>
      <a href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(businessInfo.tradeName + ", " + businessInfo.address.full)} target="_blank" rel="noopener noreferrer">Get directions <span aria-hidden="true">↗</span></a>
    </div>
  );
}
