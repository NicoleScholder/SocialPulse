import Link from "next/link";
import { BarChart3, Flame, Plus, Radar, Sparkles, Star, TrendingUp, Users, MessagesSquare } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { artistData, cleanPlatform } from "@/lib/queries";
import { INFLUENCER_STATUS } from "@/lib/constants";
import { setInfluencerStatus } from "@/app/actions";
import { ago } from "@/lib/format";
import { greeting, todayLabel } from "@/lib/greeting";
import { Bars, Heat, Kpi, PlatformChips, PlatformFilter } from "@/components/ui";
import { CardHead, EmptyState, GlassButton, GlassCard, PageHead } from "@/components/glass";
import { StatusSelect } from "@/components/StatusSelect";

export default async function ArtistPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const user = await requireUser();
  const platform = cleanPlatform((await searchParams).p);
  const { kpis, hotTrends, formatMix, radar } = await artistData(platform);

  return (
    <>
      <PageHead
        eyebrow={<><Sparkles size={14} strokeWidth={2} aria-hidden="true" /> Artist Management · {todayLabel()}</>}
        title={greeting(user.name)}
        lead="Was gerade läuft – für Talent-Scouting und Strategie-Tipps."
      >
        <PlatformFilter base="/artist" current={platform} />
      </PageHead>

      <div className="grid kpis">
        <Kpi value={kpis.trends7} label="Trends (7 Tage)" icon={TrendingUp} tone="accent" />
        <Kpi value={kpis.influencers7} label="Neue Influencer (7 Tage)" icon={Star} tone="blue" />
        <Kpi value={kpis.in_talks} label="Influencer im Gespräch" icon={MessagesSquare} tone="green" />
        <Kpi value={kpis.active_today} label="Heute aktiv im Team" icon={Users} tone="neutral" />
      </div>

      <div className="grid two mb">
        <GlassCard as="section" aria-labelledby="hot">
          <CardHead title="Heißeste Trends der Woche" icon={Flame}>
            <GlassButton href="/erfassen?typ=trend" size="sm" variant="tinted" icon={Plus}>Trend</GlassButton>
          </CardHead>
          {hotTrends.length === 0 ? (
            <EmptyState icon={TrendingUp} title="Noch ruhig diese Woche"
              action={<GlassButton href="/erfassen?typ=trend" variant="primary" size="sm" icon={Plus}>Ersten Trend erfassen</GlassButton>}>
              Du hast etwas gesehen, das gerade abhebt? Halte es fest, bevor es alle kennen.
            </EmptyState>
          ) : (
            <div className="trend-grid">
              {hotTrends.map((t) => (
                <Link key={t.id} href={`/eintraege/${t.id}`} className="tile trend">
                  <Heat n={t.heat} />
                  <h3>{t.title}</h3>
                  {t.data.format && <span className="chips"><span className="chip accent">{t.data.format}</span></span>}
                  <PlatformChips ids={t.platforms} />
                  {t.talents?.length ? (
                    <span className="chips">{t.talents.map((h) => <span key={h} className="chip blue">{h}</span>)}</span>
                  ) : null}
                  <span className="meta">{t.author} · {ago(t.created_at)}</span>
                </Link>
              ))}
            </div>
          )}
        </GlassCard>
        <GlassCard as="section">
          <CardHead title="Trend-Formate" icon={BarChart3} sub="Letzte 30 Tage" />
          <Bars rows={formatMix} tone="accent" />
        </GlassCard>
      </div>

      <GlassCard as="section">
        <CardHead title="Influencer-Radar" icon={Radar} sub="Vom ersten Blick bis zum Gespräch">
          <GlassButton href="/erfassen?typ=influencer" size="sm" variant="tinted" icon={Plus}>Influencer</GlassButton>
        </CardHead>
        <div className="kanban">
          {INFLUENCER_STATUS.map((s) => {
            const items = radar.filter((r) => (r.status ?? "beobachten") === s.id);
            return (
              <div key={s.id} className="lane">
                <div className="lane-head"><span>{s.label}</span><span className="count">{items.length}</span></div>
                {items.map((r) => (
                  <div key={r.id} className="tile lane-card hoverable">
                    <Link href={`/eintraege/${r.id}`} className="handle">{r.title}</Link>
                    <span className="small muted">{[r.data.nische, r.data.follower && `${r.data.follower} Follower`].filter(Boolean).join(" · ") || "–"}</span>
                    <PlatformChips ids={r.platforms} />
                    <div><StatusSelect action={setInfluencerStatus} hidden={{ id: r.id }} value={r.status ?? "beobachten"} options={INFLUENCER_STATUS} ariaLabel={`Status von ${r.title}`} /></div>
                  </div>
                ))}
                {items.length === 0 && <div className="lane-empty">Noch niemand hier</div>}
              </div>
            );
          })}
        </div>
      </GlassCard>
    </>
  );
}
