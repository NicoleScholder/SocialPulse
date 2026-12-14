import { Check, Palette, Plus, Sparkles, Star, TrendingUp, Type } from "lucide-react";
import { Avatar, CardHead, EmptyState, GlassButton, GlassCard, GlassInput, PageHead } from "@/components/glass";
import { Bars, Heat, Kpi, PlatformChips, TypeIcon } from "@/components/ui";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { ModalDemo } from "./ModalDemo";

// Interne Style-Guide-Seite: alle Tokens und Glas-Bausteine an einem Ort (/styleguide).
const SWATCHES = [
  ["--accent", "Akzent"], ["--accent-2", "Akzent hell"], ["--blue", "Blau"], ["--green", "Grün"], ["--red", "Rot"],
  ["--glass", "Glas"], ["--tile", "Kachel"], ["--fill", "Füllung"], ["--text", "Text"], ["--text-2", "Text 2"], ["--text-3", "Text 3"],
] as const;

export default function StyleGuide() {
  return (
    <>
      <PageHead eyebrow={<><Palette size={14} aria-hidden="true" /> Design-System</>} title="Liquid Glass" lead="Tokens, Glasflächen und Bausteine von SocialPulse." >
        <div style={{ width: 160 }}><ThemeSwitch /></div>
      </PageHead>

      <div className="stack">
        <GlassCard as="section">
          <CardHead title="Farben" icon={Palette} sub="Eine Akzentfarbe, sparsam eingesetzt. Sekundärtext über Opazität." />
          <div className="sg-swatches">
            {SWATCHES.map(([v, n]) => (
              <div key={v} className="sg-swatch"><i style={{ background: `var(${v})` }} /><b style={{ color: "var(--text)" }}>{n}</b><code>{v}</code></div>
            ))}
          </div>
        </GlassCard>

        <GlassCard as="section" className="sg-type">
          <CardHead title="Typografie" icon={Type} sub="SF Pro über den System-Font-Stack" />
          <div style={{ fontSize: "var(--t-hero)", fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 1 }}>Hero</div>
          <h1>Titel · 38 / 700</h1>
          <h2>Überschrift · 20 / 650</h2>
          <h3>Zwischenüberschrift · 17 / 650</h3>
          <p>Fließtext · 15 / 400 – ruhig und gut lesbar, mit viel Luft.</p>
          <p className="muted">Sekundärtext in reduzierter Opazität statt Grau.</p>
          <p className="small faint">Tertiärtext · 13</p>
        </GlassCard>

        <div className="grid halves">
          <GlassCard as="section">
            <CardHead title="GlassButton" />
            <div className="stack" style={{ gap: 12 }}>
              <div className="sg-row">
                <GlassButton variant="primary" icon={Plus}>Primär</GlassButton>
                <GlassButton>Sekundär</GlassButton>
                <GlassButton variant="tinted" icon={Sparkles}>Getönt</GlassButton>
              </div>
              <div className="sg-row">
                <GlassButton variant="plain">Schlicht</GlassButton>
                <GlassButton variant="danger">Löschen</GlassButton>
                <GlassButton size="sm">Klein</GlassButton>
                <GlassButton disabled>Inaktiv</GlassButton>
              </div>
              <GlassButton variant="primary" size="lg" block icon={Check}>Großer Button</GlassButton>
            </div>
          </GlassCard>

          <GlassCard as="section">
            <CardHead title="Steuerelemente" />
            <div className="stack" style={{ gap: 20 }}>
              <div className="segmented" style={{ "--n": 3, "--i": 1 } as React.CSSProperties}>
                <span className="seg-thumb" aria-hidden="true" />
                <button type="button">Trend</button><button type="button" className="on">Influencer</button><button type="button">Kooperation</button>
              </div>
              <div className="sg-row">
                <label className="switch"><input type="checkbox" defaultChecked /><span className="track" aria-hidden="true" />An</label>
                <label className="switch"><input type="checkbox" /><span className="track" aria-hidden="true" />Aus</label>
              </div>
              <div className="toggle-group">
                <label className="pill-toggle"><input type="checkbox" defaultChecked /><span><span className="check"><Check size={14} strokeWidth={3} /></span>Instagram</span></label>
                <label className="pill-toggle"><input type="checkbox" /><span><span className="check"><Check size={14} strokeWidth={3} /></span>TikTok</span></label>
              </div>
              <ModalDemo />
            </div>
          </GlassCard>
        </div>

        <div className="grid halves">
          <GlassCard as="section">
            <CardHead title="GlassInput" />
            <div className="stack">
              <GlassInput label="Handle" placeholder="@creator" />
              <GlassInput label="Link" hint="optional" placeholder="https://…" />
              <div className="alert ok small">Gespeichert.</div>
              <div className="alert err small">Bitte mindestens eine Plattform wählen.</div>
              <div className="alert info small">Die KI-Hilfe ist noch nicht eingeschaltet.</div>
            </div>
          </GlassCard>
          <GlassCard as="section">
            <CardHead title="Inhalte" />
            <div className="stack">
              <div className="sg-row"><TypeIcon type="trend" /><TypeIcon type="influencer" /><TypeIcon type="collab" /><Avatar name="Nicole" /><Avatar name="Jonas" /><Heat n={4} /></div>
              <PlatformChips ids={["instagram", "tiktok", "youtube", "snapchat"]} />
              <div className="chips"><span className="chip accent">Sound</span><span className="chip blue">@talent</span><span className="chip green">Kunde</span></div>
              <Bars rows={[{ label: "Sound", n: 8 }, { label: "Challenge", n: 5 }, { label: "Ästhetik", n: 3 }]} tone="accent" />
            </div>
          </GlassCard>
        </div>

        <div className="grid kpis" style={{ marginBottom: 0 }}>
          <Kpi value={12} label="KPI · Akzent" icon={TrendingUp} tone="accent" />
          <Kpi value={7} label="KPI · Blau" icon={Star} tone="blue" />
          <div className="glass card kpi"><div className="skel" style={{ width: "60%", height: 12 }} /><div className="skel" style={{ width: 64, height: 40, marginTop: "auto" }} /></div>
          <GlassCard lift><b>GlassCard · lift</b><p className="small muted" style={{ marginTop: 8 }}>Hebt sich beim Hover an und hellt auf.</p></GlassCard>
        </div>

        <GlassCard>
          <EmptyState icon={Sparkles} title="Leerer Zustand" action={<GlassButton variant="primary" size="sm" icon={Plus}>Aktion</GlassButton>}>
            Kurze, freundliche Microcopy statt einer leeren Fläche.
          </EmptyState>
        </GlassCard>
      </div>
    </>
  );
}
