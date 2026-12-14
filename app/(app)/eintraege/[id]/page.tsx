import { Fragment } from "react";
import { notFound } from "next/navigation";
import { ExternalLink, ImageOff, LayoutList, PartyPopper, Plus, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getEntry } from "@/lib/queries";
import { deleteEntry, setInfluencerStatus } from "@/app/actions";
import { ENTRY_TYPES, INFLUENCER_STATUS, POINTS_PER_ENTRY, POINTS_SCREENSHOT_BONUS, label } from "@/lib/constants";
import { dateTime } from "@/lib/format";
import { Heat, PlatformChips, TypeIcon } from "@/components/ui";
import { CardHead, EmptyState, GlassButton, GlassCard, PageHead } from "@/components/glass";
import { StatusSelect } from "@/components/StatusSelect";
import { ConfirmButton } from "@/components/ConfirmButton";

export default async function EntryPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ neu?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const { neu } = await searchParams;
  const e = await getEntry(Number(id) || 0);
  if (!e) notFound();
  const points = POINTS_PER_ENTRY + (e.has_shot ? POINTS_SCREENSHOT_BONUS : 0);
  const facts: [string, React.ReactNode][] = [];
  if (e.type === "trend") facts.push(["Art", e.data.format || "–"], ["Hype", <Heat key="h" n={e.heat} />]);
  if (e.type === "influencer") facts.push(["Nische", e.data.nische || "–"], ["Follower", e.data.follower || "–"]);
  if (e.type === "collab") facts.push(["Marke", e.data.brand], ["Creator", e.data.creator || "–"], ["Art", e.data.art || "–"], ["Branche", e.data.branche || "–"]);
  facts.push(["Plattform", <PlatformChips key="p" ids={e.platforms} />]);
  if (e.talents?.length) facts.push(["Passt zu", <span key="t" className="chips">{e.talents.map((t) => <span key={t} className="chip blue">{t}</span>)}</span>]);
  if (e.link) facts.push(["Link", (
    <a key="l" href={e.link} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)", wordBreak: "break-all", display: "inline-flex", alignItems: "center", gap: 6 }}>
      {e.link.replace(/^https?:\/\//, "")} <ExternalLink size={14} aria-hidden="true" />
    </a>
  )]);
  facts.push(["Erfasst von", `${e.author} · ${dateTime(e.created_at)}${e.ai_filled ? " · mit KI-Hilfe" : ""}`]);

  return (
    <>
      {neu === "1" && e.created_by === user.id && (
        <div className="glass celebrate" role="status">
          <span className="glow" aria-hidden="true" />
          <span className="msg">
            <span className="badge-ico tone-accent"><PartyPopper size={18} strokeWidth={1.9} aria-hidden="true" /></span>
            Gespeichert! Danke, dass du das Team auf dem Laufenden hältst.
          </span>
          <span className="pts">+{points} Punkte</span>
        </div>
      )}

      <PageHead
        eyebrow={<><TypeIcon type={e.type} size={14} /> {label(ENTRY_TYPES, e.type)}</>}
        title={e.title}
      >
        <div className="actions">
          <GlassButton href="/eintraege" icon={LayoutList}>Alle Funde</GlassButton>
          <GlassButton href="/erfassen" variant="primary" icon={Plus}>Nächster Fund</GlassButton>
        </div>
      </PageHead>

      <div className="grid two">
        <GlassCard as="section" aria-label="Details">
          <dl className="facts">
            {facts.map(([k, v]) => (<Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>))}
            {e.type === "influencer" && (
              <>
                <dt>Status</dt>
                <dd><StatusSelect action={setInfluencerStatus} hidden={{ id: e.id }} value={e.status ?? "beobachten"} options={INFLUENCER_STATUS} ariaLabel="Status" /></dd>
              </>
            )}
          </dl>
          {e.notes && <p className="note">{e.notes}</p>}
          {e.created_by === user.id && (
            <form action={deleteEntry} style={{ marginTop: 24 }}>
              <input type="hidden" name="id" value={e.id} />
              <ConfirmButton className="btn danger sm" title="Fund löschen?" message="Dieser Fund verschwindet für das ganze Team. Das kann nicht rückgängig gemacht werden.">
                <Trash2 size={15} strokeWidth={2} aria-hidden="true" /> Fund löschen
              </ConfirmButton>
            </form>
          )}
        </GlassCard>
        <GlassCard as="section">
          <CardHead title="Screenshot" />
          {e.has_shot
            // eslint-disable-next-line @next/next/no-img-element
            ? <img className="shot" src={`/api/screenshot/${e.id}`} alt={`Screenshot zu ${e.title}`} />
            : <EmptyState icon={ImageOff} title="Kein Screenshot">Beim nächsten Mal einfach mit ⌘V einfügen – gibt 5 Extrapunkte.</EmptyState>}
        </GlassCard>
      </div>
    </>
  );
}
