import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { cleanPlatform, listEntries } from "@/lib/queries";
import { ENTRY_TYPES, PLATFORMS, label } from "@/lib/constants";
import { ago } from "@/lib/format";
import { PlatformChips, TYPE_ICON } from "@/components/ui";

export default async function EntriesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const platform = cleanPlatform(sp.p);
  const rows = await listEntries({ q: sp.q, type: sp.typ, platform, mine: sp.meine === "1" ? user.id : undefined });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Alle Funde</h1>
          <p className="muted">Durchsuche alles, was das Team erfasst hat.</p>
        </div>
      </div>
      <form className="card" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 18 }}>
        <label className="field" style={{ flex: "2 1 240px" }}>Suche
          <input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="Marke, Creator, Trend, Notiz …" />
        </label>
        <label className="field" style={{ flex: "1 1 150px" }}>Typ
          <select name="typ" defaultValue={sp.typ ?? ""}>
            <option value="">Alle</option>
            {ENTRY_TYPES.map((t) => <option key={t.id} value={t.id}>{t.plural}</option>)}
          </select>
        </label>
        <label className="field" style={{ flex: "1 1 150px" }}>Plattform
          <select name="p" defaultValue={platform ?? ""}>
            <option value="">Alle</option>
            {PLATFORMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>
        <label className="toggle" style={{ marginBottom: 4 }}>
          <input type="checkbox" name="meine" value="1" defaultChecked={sp.meine === "1"} />
          <span>Nur meine</span>
        </label>
        <button className="btn" style={{ marginBottom: 2 }}>Filtern</button>
      </form>

      <div className="card">
        {rows.length === 0 ? (
          <div className="empty">Nichts gefunden. <Link href="/erfassen" style={{ textDecoration: "underline" }}>Ersten Fund erfassen</Link></div>
        ) : (
          <table className="data">
            <thead><tr><th>Fund</th><th>Typ</th><th>Plattform</th><th>Von</th><th>Wann</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`/eintraege/${r.id}`}><b>{TYPE_ICON[r.type]} {r.title}</b></Link>
                    {r.notes && <div className="small muted" style={{ maxWidth: 520 }}>{r.notes.slice(0, 120)}{r.notes.length > 120 ? "…" : ""}</div>}
                  </td>
                  <td>{label(ENTRY_TYPES, r.type)}</td>
                  <td><PlatformChips ids={r.platforms} /></td>
                  <td>{r.author}</td>
                  <td className="muted">{ago(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
