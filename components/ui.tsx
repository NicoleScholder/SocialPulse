import Link from "next/link";
import { Flame, Handshake, Star, TrendingUp, type LucideIcon } from "lucide-react";
import { PLATFORMS, label } from "@/lib/constants";

export function PlatformChips({ ids }: { ids: string[] }) {
  return (
    <span className="chips">
      {ids.map((id) => (
        <span key={id} className={`chip p-${id}`}><span className="dot" aria-hidden="true" />{label(PLATFORMS, id)}</span>
      ))}
    </span>
  );
}

// Plattform-Filter als Segmented Control (Links, funktioniert ohne JavaScript).
export function PlatformFilter({ base, current }: { base: string; current: string | null }) {
  const items = [{ id: null as string | null, label: "Alle" }, ...PLATFORMS.map((p) => ({ id: p.id as string | null, label: p.label as string }))];
  return (
    <nav className="scroll-x" aria-label="Plattform-Filter">
      <div className="segmented fit" style={{ "--n": items.length } as React.CSSProperties}>
        {items.map((p) => {
          const on = (current ?? null) === p.id;
          return (
            <Link key={p.label} href={p.id ? `${base}?p=${p.id}` : base} className={on ? "on" : ""} aria-current={on ? "page" : undefined} scroll={false}>
              {p.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

type Tone = "accent" | "blue" | "green" | "neutral";

export function Kpi({ value, label: lbl, icon: Icon, tone = "accent" }: { value: number | string; label: string; icon: LucideIcon; tone?: Tone }) {
  return (
    <div className={`glass card kpi tone-${tone}`}>
      <div className="kpi-top">
        <span className="lbl">{lbl}</span>
        <span className="badge-ico"><Icon size={17} strokeWidth={1.9} aria-hidden="true" /></span>
      </div>
      <div className="val">{value}</div>
    </div>
  );
}

export function Bars({ rows, tone = "blue" }: { rows: { label: string; n: number }[]; tone?: "blue" | "accent" }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (rows.length === 0) return <div className="empty"><p>Hier erscheinen die Zahlen, sobald die ersten Funde da sind.</p></div>;
  const vars = tone === "accent"
    ? ({ "--bar-a": "var(--accent)", "--bar-b": "var(--accent-2)" } as React.CSSProperties)
    : undefined;
  return (
    <div className="bars" style={vars}>
      {rows.map((r, i) => (
        <div key={r.label} className="bar-row">
          <span>{r.label}</span>
          <b>{r.n}</b>
          <div className="bar-track"><div style={{ width: `${(r.n / max) * 100}%`, animationDelay: `${i * 60}ms` }} /></div>
        </div>
      ))}
    </div>
  );
}

export function Heat({ n }: { n: number | null }) {
  if (!n) return null;
  return (
    <span className="heat" title={`Hype ${n} von 5`} aria-label={`Hype ${n} von 5`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= n ? "" : "off"}><Flame size={14} strokeWidth={2} aria-hidden="true" /></span>
      ))}
    </span>
  );
}

export const TYPE_ICON: Record<string, LucideIcon> = { trend: TrendingUp, influencer: Star, collab: Handshake };

export function TypeIcon({ type, size = 18 }: { type: string; size?: number }) {
  const Icon = TYPE_ICON[type] ?? TrendingUp;
  return <span className={`type-ico type-${type}`}><Icon size={size} strokeWidth={1.9} aria-hidden="true" /></span>;
}
