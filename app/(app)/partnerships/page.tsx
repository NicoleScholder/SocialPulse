import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { cleanPlatform, partnershipsData } from "@/lib/queries";
import { BRAND_STATUS } from "@/lib/constants";
import { setBrandStatus } from "@/app/actions";
import { ago } from "@/lib/format";
import { Bars, Kpi, PlatformChips, PlatformFilter, TYPE_ICON } from "@/components/ui";
import { StatusSelect } from "@/components/StatusSelect";

export default async function PartnershipsPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const user = await requireUser();
  const platform = cleanPlatform((await searchParams).p);
  const { kpis, brands, latest, branchen } = await partnershipsData(platform);
  const weekAgo = Date.now() - 7 * 86400000;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hallo {user.name.split(" ")[0]} 👋</h1>
          <p className="muted">Partnerships · Welche Marken gerade mit Creatorn arbeiten – und Budget haben.</p>
        </div>
        <PlatformFilter base="/partnerships" current={platform} />
      </div>

      <div className="grid kpis">
        <Kpi value={kpis.brands30} label="Aktive Marken (30 Tage)" />
        <Kpi value={kpis.collabs7} label="Kooperationen (7 Tage)" accent="var(--blue)" />
        <Kpi value={kpis.newBrands7} label="Neu entdeckte Marken (7 Tage)" accent="var(--brown)" />
        <Kpi value={kpis.inTalks} label="Marken im Gespräch" accent="var(--beige-2)" />
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-head">
          <h2>Marken-Radar</h2>
          <Link href="/erfassen?typ=collab" className="btn">+ Kooperation</Link>
        </div>
        {brands.length === 0 ? (
          <div className="empty">Noch keine Kooperationen erfasst.</div>
        ) : (
          <table className="data">
            <thead>
              <tr><th>Marke</th><th>Koops (30 T.)</th><th>Plattformen</th><th>Mit Creatorn</th><th>Zuletzt gesehen</th><th>Akquise-Status</th></tr>
            </thead>
            <tbody>
              {brands.map((b) => (
                <tr key={b.key}>
                  <td>
                    <b>{b.brand}</b>
                    {new Date(b.first_seen).getTime() > weekAgo && <span className="tag-new">NEU</span>}
                    {b.branche && <div className="small muted">{b.branche}</div>}
                  </td>
                  <td className="num">{b.n30}</td>
                  <td><PlatformChips ids={b.platforms ?? []} /></td>
                  <td className="small">{(b.creators ?? []).join(", ") || "–"}</td>
                  <td className="muted">{ago(b.last_seen)}</td>
                  <td><StatusSelect action={setBrandStatus} hidden={{ brand: b.brand }} value={b.status} options={BRAND_STATUS} ariaLabel={`Status von ${b.brand}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="grid two">
        <div className="card">
          <div className="card-head"><h2>Neueste Kooperationen</h2></div>
          {latest.length === 0 ? <div className="empty">Noch nichts erfasst.</div> : (
            <div className="feed">
              {latest.map((c) => (
                <Link key={c.id} href={`/eintraege/${c.id}`}>
                  <span className="ico">{TYPE_ICON.collab}</span>
                  <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <b>{c.title}</b>
                    <span className="small muted">{c.data.art} · {c.author} · {ago(c.created_at)}</span>
                  </span>
                  <span style={{ marginLeft: "auto" }}><PlatformChips ids={c.platforms} /></span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="card">
          <div className="card-head"><h2>Branchen (30 Tage)</h2></div>
          <Bars rows={branchen} color="var(--orange)" />
        </div>
      </div>
    </>
  );
}
