import Link from "next/link";
import { PLATFORMS, label } from "@/lib/constants";

export function PlatformChips({ ids }: { ids: string[] }) {
  return (
    <span className="chips">
      {ids.map((id) => (
        <span key={id} className={`chip p-${id}`}>{label(PLATFORMS, id)}</span>
      ))}
    </span>
  );
}

export function PlatformFilter({ base, current }: { base: string; current: string | null }) {
  return (
    <div className="filters">
      <Link href={base} className={!current ? "on" : ""}>Alle Plattformen</Link>
      {PLATFORMS.map((p) => (
        <Link key={p.id} href={`${base}?p=${p.id}`} className={current === p.id ? "on" : ""}>{p.label}</Link>
      ))}
    </div>
  );
}

export function Kpi({ value, label: lbl, accent }: { value: number | string; label: string; accent?: string }) {
  return (
    <div className="card kpi" style={accent ? ({ "--accent": accent } as React.CSSProperties) : undefined}>
      <div className="lbl">{lbl}</div>
      <div className="val">{value}</div>
    </div>
  );
}

export function Bars({ rows, color }: { rows: { label: string; n: number }[]; color?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (rows.length === 0) return <div className="empty">Noch keine Daten.</div>;
  return (
    <div className="bars">
      {rows.map((r) => (
        <div key={r.label} className="bar-row">
          <span>{r.label}</span>
          <b>{r.n}</b>
          <div className="bar-track"><div style={{ width: `${(r.n / max) * 100}%`, background: color }} /></div>
        </div>
      ))}
    </div>
  );
}

export function Heat({ n }: { n: number | null }) {
  if (!n) return null;
  return <span className="heat" title={`Hype ${n} von 5`}>{"🔥".repeat(n)}</span>;
}

export const TYPE_ICON: Record<string, string> = { trend: "📈", influencer: "⭐", collab: "🤝" };
