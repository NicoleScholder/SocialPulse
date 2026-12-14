"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Handshake, LayoutList, Plus, Sparkles, Users } from "lucide-react";

const LINKS = [
  { href: "/artist", label: "Artist Management", short: "Artists", Icon: Sparkles },
  { href: "/partnerships", label: "Partnerships", short: "Partner", Icon: Handshake },
  { href: "/eintraege", label: "Alle Funde", short: "Funde", Icon: LayoutList },
  { href: "/talente", label: "Unsere Talente", short: "Talente", Icon: Users },
];

// Desktop: Navigation in der Glas-Sidebar.
export function NavLinks() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Hauptnavigation">
      {LINKS.map(({ href, label, Icon }) => {
        const on = path.startsWith(href);
        return (
          <Link key={href} href={href} className={on ? "active" : ""} aria-current={on ? "page" : undefined}>
            <Icon size={19} strokeWidth={1.75} className="icon" aria-hidden="true" /> {label}
          </Link>
        );
      })}
    </nav>
  );
}

// Mobil: schwebende Tab Bar unten, Erfassen in der Mitte.
export function TabBar() {
  const path = usePathname();
  const tab = ({ href, short, Icon }: (typeof LINKS)[number]) => {
    const on = path.startsWith(href);
    return (
      <Link key={href} href={href} className={on ? "active" : ""} aria-current={on ? "page" : undefined}>
        <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
        {short}
      </Link>
    );
  };
  return (
    <nav className="tabbar glass glass-strong" aria-label="Hauptnavigation">
      {LINKS.slice(0, 2).map(tab)}
      <Link href="/erfassen" className={`add ${path.startsWith("/erfassen") ? "on" : ""}`} aria-label="Fund erfassen">
        <Plus size={26} strokeWidth={2.25} aria-hidden="true" />
      </Link>
      {LINKS.slice(2).map(tab)}
    </nav>
  );
}
