import { Users } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listTalents } from "@/lib/queries";
import { Avatar, CardHead, EmptyState, GlassCard, PageHead } from "@/components/glass";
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
      <PageHead title="Unsere Talente" lead="Damit Trends den passenden Talenten zugeordnet werden können." />
      {rosters.length === 0 && (
        <GlassCard className="mb">
          <EmptyState icon={Users} title="Noch keine Talente">
            Importiere unten eure Liste als CSV – danach lassen sich Trends direkt zuordnen.
          </EmptyState>
        </GlassCard>
      )}
      {rosters.map((roster) => {
        const list = talents.filter((t) => t.roster === roster);
        return (
          <GlassCard key={roster} as="section" className="mb">
            <CardHead title={roster} sub={`${list.length} ${list.length === 1 ? "Talent" : "Talente"} · Follower je Plattform`} />
            <div className="table-scroll">
              <table className="data">
                <thead><tr><th>Talent</th>{COLS.map(([, , l]) => <th key={l}>{l}</th>)}<th>Passende Trends (30 T.)</th></tr></thead>
                <tbody>
                  {list.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                          <Avatar name={t.handle.replace(/^@/, "")} />
                          <b>{t.handle}</b>
                        </span>
                      </td>
                      {COLS.map(([p, k, l]) => <td key={l} className="num">{t.stats?.[p]?.[k] ?? <span className="faint">–</span>}</td>)}
                      <td>
                        {t.trends?.length ? (
                          <span className="chips">{t.trends.slice(0, 3).map((x, i) => <span key={i} className="chip accent">{x}</span>)}{t.trends.length > 3 && <span className="chip">+{t.trends.length - 3}</span>}</span>
                        ) : <span className="faint small">–</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        );
      })}
      <TalentForms rosters={rosters} />
    </>
  );
}
