import Link from "next/link";
import { BarChart3, Building2, ChevronRight, Handshake, Inbox, MessagesSquare, Plus, Radar, Sparkle, Store } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { cleanPlatform, partnershipsData } from "@/lib/queries";
import { BRAND_STATUS } from "@/lib/constants";
import { setBrandStatus } from "@/app/actions";
import { ago } from "@/lib/format";
import { greeting, todayLabel } from "@/lib/greeting";
import { Bars, Kpi, PlatformChips, PlatformFilter, TypeIcon } from "@/components/ui";
import { CardHead, EmptyState, GlassButton, GlassCard, PageHead } from "@/components/glass";
import { StatusSelect } from "@/components/StatusSelect";

export default async function PartnershipsPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const user = await requireUser();
  const platform = cleanPlatform((await searchParams).p);
  const { kpis, brands, latest, branchen } = await partnershipsData(platform);
  const weekAgo = Date.now() - 7 * 86400000;

  return (
    <>
      <PageHead
        eyebrow={<><Handshake size={14} strokeWidth={2} aria-hidden="true" /> Partnerships · {todayLabel()}</>}
        title={greeting(user.name)}
        lead="Welche Marken gerade mit Creatorn arbeiten – und Budget haben."
      >
        <PlatformFilter base="/partnerships" current={platform} />
      </PageHead>

      <div className="grid kpis">
        <Kpi value={kpis.brands30} label="Aktive Marken (30 Tage)" icon={Store} tone="accent" />
        <Kpi value={kpis.collabs7} label="Kooperationen (7 Tage)" icon={Handshake} tone="blue" />
        <Kpi value={kpis.newBrands7} label="Neu entdeckte Marken (7 Tage)" icon={Sparkle} tone="green" />
        <Kpi value={kpis.inTalks} label="Marken im Gespräch" icon={MessagesSquare} tone="neutral" />
      </div>

      <GlassCard as="section" className="mb">
        <CardHead title="Marken-Radar" icon={Radar} sub="Wer kooperiert gerade, wie oft und wo">
          <GlassButton href="/erfassen?typ=collab" size="sm" variant="tinted" icon={Plus}>Kooperation</GlassButton>
        </CardHead>
        {brands.length === 0 ? (
          <EmptyState icon={Building2} title="Noch keine Marken auf dem Radar"
            action={<GlassButton href="/erfassen?typ=collab" variant="primary" size="sm" icon={Plus}>Kooperation erfassen</GlassButton>}>
            Sobald jemand eine #ad oder ein PR-Paket entdeckt, taucht die Marke hier auf.
          </EmptyState>
        ) : (
          <div className="table-scroll">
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
                    <td className="big">{b.n30}</td>
                    <td><PlatformChips ids={b.platforms ?? []} /></td>
                    <td className="small muted" style={{ maxWidth: 220 }}>{(b.creators ?? []).join(", ") || "–"}</td>
                    <td className="small muted" style={{ whiteSpace: "nowrap" }}>{ago(b.last_seen)}</td>
                    <td><StatusSelect action={setBrandStatus} hidden={{ brand: b.brand }} value={b.status} options={BRAND_STATUS} ariaLabel={`Status von ${b.brand}`} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      <div className="grid two">
        <GlassCard as="section">
          <CardHead title="Neueste Kooperationen" icon={Handshake} />
          {latest.length === 0 ? (
            <EmptyState icon={Inbox} title="Noch nichts erfasst">Die neuesten Funde aus dem Team landen hier.</EmptyState>
          ) : (
            <div className="list">
              {latest.map((c) => (
                <Link key={c.id} href={`/eintraege/${c.id}`} className="list-row">
                  <TypeIcon type="collab" />
                  <span className="row-main">
                    <span className="row-title">{c.title}</span>
                    <span className="row-sub">{[c.data.art, c.author, ago(c.created_at)].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="row-end">
                    <PlatformChips ids={c.platforms} />
                    <ChevronRight size={16} className="chev" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </GlassCard>
        <GlassCard as="section">
          <CardHead title="Branchen" icon={BarChart3} sub="Letzte 30 Tage" />
          <Bars rows={branchen} tone="blue" />
        </GlassCard>
      </div>
    </>
  );
}
