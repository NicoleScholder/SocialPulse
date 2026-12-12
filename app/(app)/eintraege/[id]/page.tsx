import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getEntry } from "@/lib/queries";
import { deleteEntry, setInfluencerStatus } from "@/app/actions";
import { ENTRY_TYPES, INFLUENCER_STATUS, POINTS_PER_ENTRY, POINTS_SCREENSHOT_BONUS, label } from "@/lib/constants";
import { dateTime } from "@/lib/format";
import { Heat, PlatformChips, TYPE_ICON } from "@/components/ui";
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
  if (e.type === "trend") facts.push(["Art", e.data.format], ["Hype", <Heat key="h" n={e.heat} />]);
  if (e.type === "influencer") facts.push(["Nische", e.data.nische || "–"], ["Follower", e.data.follower || "–"]);
  if (e.type === "collab") facts.push(["Marke", e.data.brand], ["Creator", e.data.creator || "–"], ["Art", e.data.art], ["Branche", e.data.branche || "–"]);
  facts.push(["Plattform", <PlatformChips key="p" ids={e.platforms} />]);
  if (e.talents?.length) facts.push(["Passt zu", <span key="t" className="chips">{e.talents.map((t) => <span key={t} className="chip blue">{t}</span>)}</span>]);
  if (e.link) facts.push(["Link", <a key="l" href={e.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline", wordBreak: "break-all" }}>{e.link}</a>]);
  facts.push(["Erfasst von", `${e.author} · ${dateTime(e.created_at)}${e.ai_filled ? " · mit KI-Hilfe" : ""}`]);

  return (
    <>
      {neu === "1" && e.created_by === user.id && (
        <div className="celebrate">
          <span>Gespeichert! Danke, dass du das Team auf dem Laufenden hältst.</span>
          <b>+{points} Punkte</b>
        </div>
      )}
      <div className="page-head">
        <div>
          <p className="small muted">{TYPE_ICON[e.type]} {label(ENTRY_TYPES, e.type)}</p>
          <h1>{e.title}</h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link href="/erfassen" className="btn">+ Nächster Fund</Link>
          <Link href="/eintraege" className="btn">Alle Funde</Link>
        </div>
      </div>
      <div className="grid two">
        <div className="card">
          <dl className="facts">
            {facts.map(([k, v]) => (<Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>))}
            {e.type === "influencer" && (
              <>
                <dt>Status</dt>
                <dd><StatusSelect action={setInfluencerStatus} hidden={{ id: e.id }} value={e.status ?? "beobachten"} options={INFLUENCER_STATUS} ariaLabel="Status" /></dd>
              </>
            )}
          </dl>
          {e.notes && <p style={{ marginTop: 18, whiteSpace: "pre-wrap" }}>{e.notes}</p>}
          {e.created_by === user.id && (
            <form action={deleteEntry} style={{ marginTop: 22 }}>
              <input type="hidden" name="id" value={e.id} />
              <ConfirmButton className="btn danger" message="Diesen Fund wirklich löschen? Das kann nicht rückgängig gemacht werden.">Fund löschen</ConfirmButton>
            </form>
          )}
        </div>
        <div className="card">
          <h2 style={{ marginBottom: 12 }}>Screenshot</h2>
          {e.has_shot
            // eslint-disable-next-line @next/next/no-img-element
            ? <img className="shot" src={`/api/screenshot/${e.id}`} alt={`Screenshot zu ${e.title}`} />
            : <div className="empty">Kein Screenshot.</div>}
        </div>
      </div>
    </>
  );
}
