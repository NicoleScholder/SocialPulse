import Link from "next/link";
import { ChevronRight, Plus, Search, SearchX, SlidersHorizontal } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { cleanPlatform, listEntries } from "@/lib/queries";
import { ENTRY_TYPES, PLATFORMS, label } from "@/lib/constants";
import { ago } from "@/lib/format";
import { PlatformChips, TypeIcon } from "@/components/ui";
import { EmptyState, GlassButton, GlassCard, PageHead } from "@/components/glass";

export default async function EntriesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const platform = cleanPlatform(sp.p);
  const rows = await listEntries({ q: sp.q, type: sp.typ, platform, mine: sp.meine === "1" ? user.id : undefined });
  const filtered = Boolean(sp.q || sp.typ || platform || sp.meine === "1");

  return (
    <>
      <PageHead title="Alle Funde" lead="Durchsuche alles, was das Team erfasst hat.">
        <GlassButton href="/erfassen" variant="primary" icon={Plus}>Fund erfassen</GlassButton>
      </PageHead>

      <GlassCard as="form" className="mb" aria-label="Funde filtern">
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-end" }}>
          <label className="field" style={{ flex: "3 1 260px" }}>
            <span>Suche</span>
            <span className="search-field">
              <Search size={17} strokeWidth={2} className="icon" aria-hidden="true" />
              <input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="Marke, Creator, Trend, Notiz …" />
            </span>
          </label>
          <label className="field" style={{ flex: "1 1 150px" }}>
            <span>Typ</span>
            <select name="typ" defaultValue={sp.typ ?? ""}>
              <option value="">Alle</option>
              {ENTRY_TYPES.map((t) => <option key={t.id} value={t.id}>{t.plural}</option>)}
            </select>
          </label>
          <label className="field" style={{ flex: "1 1 150px" }}>
            <span>Plattform</span>
            <select name="p" defaultValue={platform ?? ""}>
              <option value="">Alle</option>
              {PLATFORMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </label>
          <label className="switch" style={{ minHeight: 44 }}>
            <input type="checkbox" name="meine" value="1" defaultChecked={sp.meine === "1"} />
            <span className="track" aria-hidden="true" />
            Nur meine
          </label>
          <button className="btn tinted" style={{ minHeight: 44 }}>
            <SlidersHorizontal size={16} strokeWidth={2} aria-hidden="true" /> Filtern
          </button>
        </div>
      </GlassCard>

      <GlassCard as="section" aria-label="Ergebnisse">
        {rows.length === 0 ? (
          filtered ? (
            <EmptyState icon={SearchX} title="Nichts gefunden"
              action={<GlassButton href="/eintraege" size="sm">Filter zurücksetzen</GlassButton>}>
              Probier einen anderen Suchbegriff oder lockere die Filter.
            </EmptyState>
          ) : (
            <EmptyState icon={Search} title="Hier ist noch alles leer"
              action={<GlassButton href="/erfassen" variant="primary" size="sm" icon={Plus}>Ersten Fund erfassen</GlassButton>}>
              Jeder Fund macht das Team ein bisschen schlauer. Fang einfach an.
            </EmptyState>
          )
        ) : (
          <>
            <div className="small faint" style={{ padding: "0 12px 8px" }}>{rows.length} {rows.length === 1 ? "Fund" : "Funde"}</div>
            <div className="list">
              {rows.map((r) => (
                <Link key={r.id} href={`/eintraege/${r.id}`} className="list-row">
                  <TypeIcon type={r.type} />
                  <span className="row-main">
                    <span className="row-title">{r.title}</span>
                    <span className="row-sub">
                      {label(ENTRY_TYPES, r.type)} · {r.author} · {ago(r.created_at)}
                      {r.notes ? ` — ${r.notes.slice(0, 120)}${r.notes.length > 120 ? "…" : ""}` : ""}
                    </span>
                  </span>
                  <span className="row-end">
                    <PlatformChips ids={r.platforms} />
                    <ChevronRight size={16} className="chev" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
      </GlassCard>
    </>
  );
}
