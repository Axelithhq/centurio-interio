"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/portfolio", "Portfolio"], ["/services", "Services"],
  ["/about", "Studio"], ["/inspector", "360° Studio"], ["/contact", "Contact"],
];

export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [path]);

  return (
    <header className="studio-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <nav className="studio-nav" aria-label="Main navigation">
        <Link href="/" className="studio-brand" onClick={() => setOpen(false)}>
          <Image src="/logo.png" alt="" width={38} height={38} />
          <span>Centurio <small>Designs</small></span>
        </Link>
        <button ref={toggle} className="studio-menu-toggle" type="button" aria-expanded={open} aria-controls="studio-navigation" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <div id="studio-navigation" className="studio-nav-links" data-open={open}>
          {links.map(([href, label]) => (
            <Link key={href} href={href} prefetch={href === "/inspector" ? false : undefined}
              className={href === "/contact" ? "studio-nav-contact" : undefined}
              aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>
              {label}{href === "/contact" && <span aria-hidden="true"> ↗</span>}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
