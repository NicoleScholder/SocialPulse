import { requireUser } from "@/lib/auth";
import { listTalents } from "@/lib/queries";
import { TalentForms } from "./TalentForms";

const COLS: [string, string, string][] = [
  ["tiktok", "follower", "TikTok"],
  ["instagram", "follower", "Instagram"],
  ["youtube", "follower", "YouTube"],
  ["snapchat", "follower", "Snapchat"],
];

export default async function TalentsPage() {
  await requireUser();
  const talents = await listTalents();
  const rosters = [...new Set(talents.map((t) => t.roster))];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Unsere Talente</h1>
          <p className="muted">Damit Trends den passenden Talenten zugeordnet werden können.</p>
        </div>
      </div>
      {rosters.length === 0 && <div className="card empty" style={{ marginBottom: 18 }}>Noch keine Talente – importiere unten eure Liste.</div>}
      {rosters.map((roster) => (
        <div key={roster} className="card" style={{ marginBottom: 18 }}>
          <div className="card-head"><h2>{roster}</h2><span className="small muted">{talents.filter((t) => t.roster === roster).length} Talente</span></div>
          <table className="data">
            <thead><tr><th>Talent</th>{COLS.map(([, , l]) => <th key={l}>{l}</th>)}<th>Passende Trends (30 T.)</th></tr></thead>
            <tbody>
              {talents.filter((t) => t.roster === roster).map((t) => (
                <tr key={t.id}>
                  <td><b>{t.handle}</b></td>
                  {COLS.map(([p, k, l]) => <td key={l}>{t.stats?.[p]?.[k] ?? <span className="muted">–</span>}</td>)}
                  <td>
                    {t.trends?.length ? (
                      <span className="chips">{t.trends.slice(0, 3).map((x, i) => <span key={i} className="chip orange">{x}</span>)}{t.trends.length > 3 && <span className="chip">+{t.trends.length - 3}</span>}</span>
                    ) : <span className="muted small">–</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <TalentForms rosters={rosters} />
    </>
  );
}
