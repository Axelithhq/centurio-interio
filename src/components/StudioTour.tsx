"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

const Room360Inspector = dynamic(() => import("@/components/Room360Inspector"), {
  ssr: false,
  loading: () => <p className="studio-tour-status text-center" role="status">Opening the 3D viewer…</p>,
});

export default function StudioTour({ standalone = false }: { standalone?: boolean }) {
  const [started, setStarted] = useState(false);
  const Heading = standalone ? "h1" : "h2";

  return (
    <section className="bg-luxury-dark text-white">
      <div className="studio-tour">
        <Heading className="font-serif-luxury text-4xl sm:text-6xl mb-4">360° <span className="gold-text">Studio</span></Heading>
        <p className="text-gray-300">Explore a furnished apartment. Drag to look around and select a room to change views.</p>
        <div className="studio-actions">
          {!started && <button className="studio-button border-gold text-white" type="button" onClick={() => setStarted(true)}>Open 3D tour ↗</button>}
          <Link href="/gallery" className="studio-text-link">View the gallery ↗</Link>
        </div>
      </div>
      {started && <Room360Inspector />}
    </section>
  );
}

