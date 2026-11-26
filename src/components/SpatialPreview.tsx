"use client";

import type { PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";

export default function SpatialPreview() {
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = event.currentTarget;
    const bounds = frame.getBoundingClientRect();
    frame.style.setProperty("--tilt-x", ((0.5 - (event.clientY - bounds.top) / bounds.height) * 9) + "deg");
    frame.style.setProperty("--tilt-y", (((event.clientX - bounds.left) / bounds.width - 0.5) * 11) + "deg");
  }

  function reset(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--tilt-x");
    event.currentTarget.style.removeProperty("--tilt-y");
  }

  return (
    <div className="studio-stage" onPointerMove={tilt} onPointerLeave={reset}>
      <figure className="studio-frame">
        <Image src="/transformations/room4_after.jpg" alt="Interior design visualisation" priority fill sizes="(max-width: 800px) 92vw, (max-width: 1440px) 53vw, 750px" />
        <figcaption><Link href="/inspector" prefetch={false}>Explore the 360° studio <span aria-hidden="true">↗</span></Link></figcaption>
      </figure>
    </div>
  );
}
