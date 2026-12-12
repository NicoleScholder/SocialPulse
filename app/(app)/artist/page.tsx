import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { artistData, cleanPlatform } from "@/lib/queries";
import { INFLUENCER_STATUS } from "@/lib/constants";
import { setInfluencerStatus } from "@/app/actions";
import { ago } from "@/lib/format";
import { Bars, Heat, Kpi, PlatformChips, PlatformFilter } from "@/components/ui";
import { StatusSelect } from "@/components/StatusSelect";

export default async function ArtistPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const user = await requireUser();
  const platform = cleanPlatform((await searchParams).p);
  const { kpis, hotTrends, formatMix, radar } = await artistData(platform);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hallo {user.name.split(" ")[0]} 👋</h1>
          <p className="muted">Artist Management · Was gerade läuft – für Talent-Scouting und Strategie-Tipps.</p>
        </div>
        <PlatformFilter base="/artist" current={platform} />
      </div>

      <div className="grid kpis">
        <Kpi value={kpis.trends7} label="Trends (7 Tage)" />
        <Kpi value={kpis.influencers7} label="Neue Influencer (7 Tage)" accent="var(--blue)" />
        <Kpi value={kpis.in_talks} label="Influencer im Gespräch" accent="var(--brown)" />
        <Kpi value={kpis.active_today} label="Teammitglieder heute aktiv" accent="var(--beige-2)" />
      </div>

      <div className="grid two" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="card-head">
            <h2>Heißeste Trends der Woche</h2>
            <Link href="/erfassen?typ=trend" className="btn">+ Trend</Link>
          </div>
          {hotTrends.length === 0 ? (
            <div className="empty">Diese Woche noch keine Trends erfasst. Sei die/der Erste!</div>
          ) : (
            <div className="trend-grid">
              {hotTrends.map((t) => (
                <Link key={t.id} href={`/eintraege/${t.id}`} className="trend">
                  <Heat n={t.heat} />
                  <h3>{t.title}</h3>
                  <span className="chips">
                    <span className="chip orange">{t.data.format}</span>
                  </span>
                  <PlatformChips ids={t.platforms} />
                  {t.talents?.length ? (
                    <span className="chips">{t.talents.map((h) => <span key={h} className="chip blue">{h}</span>)}</span>
                  ) : null}
                  <span className="meta">{t.author} · {ago(t.created_at)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="card">
          <div className="card-head"><h2>Trend-Formate (30 Tage)</h2></div>
          <Bars rows={formatMix} />
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Influencer-Radar</h2>
          <Link href="/erfassen?typ=influencer" className="btn">+ Influencer</Link>
        </div>
        <div className="kanban">
          {INFLUENCER_STATUS.map((s) => {
            const items = radar.filter((r) => (r.status ?? "beobachten") === s.id);
            return (
              <div key={s.id} className="lane">
                <div className="lane-head"><span>{s.label}</span><span>{items.length}</span></div>
                {items.map((r) => (
                  <div key={r.id} className="lane-card">
                    <Link href={`/eintraege/${r.id}`} className="handle">{r.title}</Link>
                    <span className="small muted">{[r.data.nische, r.data.follower && `${r.data.follower} Follower`].filter(Boolean).join(" · ") || "–"}</span>
                    <PlatformChips ids={r.platforms} />
                    <StatusSelect action={setInfluencerStatus} hidden={{ id: r.id }} value={r.status ?? "beobachten"} options={INFLUENCER_STATUS} ariaLabel={`Status von ${r.title}`} />
                  </div>
                ))}
                {items.length === 0 && <div className="small muted" style={{ padding: 6 }}>Leer</div>}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
