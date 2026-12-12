"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/artist", label: "Artist Management" },
  { href: "/partnerships", label: "Partnerships" },
  { href: "/eintraege", label: "Alle Funde" },
  { href: "/talente", label: "Unsere Talente" },
];

export function NavLinks() {
  const path = usePathname();
  return (
    <nav className="nav">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={path.startsWith(l.href) ? "active" : ""}>
          <span className="dot" /> {l.label}
        </Link>
      ))}
    </nav>
  );
}
