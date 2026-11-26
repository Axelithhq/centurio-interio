"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

const Room360Inspector = dynamic(() => import("@/components/Room360Inspector"), {
  ssr: false,
  loading: () => <p className="studio-tour-status" role="status">Opening the 3D viewer…</p>,
});

export default function InspectorPage() {
  const [started, setStarted] = useState(false);

  return (
    <div className="studio-home">
      <section className="studio-tour">
        <p className="studio-label">Centurio Designs</p>
        <h1>360° studio</h1>
        <p>Explore a furnished apartment. Drag to look around and select a room to change views.</p>
        <div className="studio-actions">
          {!started && <button className="studio-button" type="button" onClick={() => setStarted(true)}>Open 3D tour ↗</button>}
          <Link href="/gallery" className="studio-text-link">View the gallery ↗</Link>
          <Link href="/contact" className="studio-text-link">Discuss your project ↗</Link>
        </div>
      </section>
      {started && <Room360Inspector />}
    </div>
  );
}
