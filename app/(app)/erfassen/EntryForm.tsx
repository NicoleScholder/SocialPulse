"use client";

import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Check, CheckCircle2, Flame, ImagePlus, Info, Sparkles, X } from "lucide-react";
import { createEntry } from "@/app/actions";
import { COLLAB_KINDS, ENTRY_TYPES, PLATFORMS, TREND_FORMATS, type EntryType } from "@/lib/constants";

type Talent = { id: number; handle: string; roster: string };
type Fields = Record<string, string>;

const EMPTY: Fields = { title: "", format: "", handle: "", nische: "", follower: "", brand: "", creator: "", art: "", branche: "", link: "", notes: "" };

// Verkleinert Screenshots im Browser (max. 1600 px, JPEG) – schneller Upload, günstigere KI.
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
  if (!blob) return file;
  return new File([blob], "screenshot.jpg", { type: "image/jpeg" });
}

export function EntryForm({ initialType, talents, aiOn }: { initialType: EntryType; talents: Talent[]; aiOn: boolean }) {
  const [state, action, pending] = useActionState(createEntry, undefined);
  const [type, setType] = useState<EntryType>(initialType);
  const [f, setF] = useState<Fields>(EMPTY);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [heat, setHeat] = useState(3);
  const [picked, setPicked] = useState<number[]>([]);
  const [talentQuery, setTalentQuery] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [ai, setAi] = useState<{ busy: boolean; msg?: string; err?: string; used?: boolean }>({ busy: false });
  const inputRef = useRef<HTMLInputElement>(null);

  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const takeFile = useCallback(async (raw: File | null | undefined) => {
    if (!raw) return;
    if (!raw.type.startsWith("image/")) {
      setAi({ busy: false, err: "Bitte ein Bild (PNG, JPG, WebP) verwenden." });
      return;
    }
    const small = await shrink(raw).catch(() => raw);
    setFile(small);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(small);
    });
    setAi({ busy: false });
  }, []);

  // Screenshot direkt mit ⌘V / Strg+V einfügen
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find((i) => i.type.startsWith("image/"));
      if (item) {
        e.preventDefault();
        takeFile(item.getAsFile());
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [takeFile]);

  async function runAi() {
    if (!file) return;
    setAi({ busy: true });
    const body = new FormData();
    body.set("type", type);
    body.set("image", file);
    try {
      const res = await fetch("/api/analyze", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAi({ busy: false, err: json.error ?? "Die KI konnte nicht helfen – bitte manuell ausfüllen." });
        return;
      }
      const out = json.fields as Record<string, unknown>;
      setF((p) => {
        const next = { ...p };
        for (const [k, v] of Object.entries(out)) {
          if (typeof v === "string" && v && k in next && !p[k]) next[k] = v;
        }
        return next;
      });
      if (Array.isArray(out.platforms) && out.platforms.length && platforms.length === 0) {
        setPlatforms(out.platforms.filter((x): x is string => typeof x === "string"));
      }
      setAi({ busy: false, used: true, msg: "Die KI hat die Felder vorausgefüllt – bitte kurz prüfen." });
    } catch {
      setAi({ busy: false, err: "Keine Verbindung zur KI – bitte manuell ausfüllen." });
    }
  }

  const visibleTalents = useMemo(() => {
    const q = talentQuery.trim().toLowerCase();
    return talents.filter((t) => !q || t.handle.toLowerCase().includes(q) || picked.includes(t.id));
  }, [talents, talentQuery, picked]);

  const submit = (fd: FormData) => {
    if (file) fd.set("screenshot", file);
    return action(fd);
  };

  const typeIndex = ENTRY_TYPES.findIndex((t) => t.id === type);
  const hint = ENTRY_TYPES[typeIndex]?.hint;

  return (
    <form action={submit}>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="heat" value={heat} />
      <input type="hidden" name="ai_filled" value={ai.used ? "1" : "0"} />

      <div style={{ marginBottom: 24, maxWidth: 560 }}>
        <div className="segmented big" role="radiogroup" aria-label="Was hast du gefunden?"
          style={{ "--n": ENTRY_TYPES.length, "--i": typeIndex } as React.CSSProperties}>
          <span className="seg-thumb" aria-hidden="true" />
          {ENTRY_TYPES.map((t) => (
            <button key={t.id} type="button" role="radio" aria-checked={type === t.id}
              className={type === t.id ? "on" : ""} onClick={() => setType(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 10, paddingLeft: 4 }} aria-live="polite">{hint}</p>
      </div>

      <div className="grid two">
        <div className="glass card">
          <div className="form-grid">
            {type === "trend" && (
              <>
                <label className="field full"><span>Name des Trends <span aria-hidden="true">*</span></span>
                  <input type="text" name="title" value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="z. B. „Day in my life“ in 0,5x" required />
                </label>
                <label className="field"><span>Art</span>
                  <select name="format" value={f.format} onChange={(e) => set("format", e.target.value)}>
                    <option value="">Bitte wählen</option>
                    {TREND_FORMATS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
                <div className="field"><span>Wie heiß ist der Trend?</span>
                  <div className="heat-pick" role="radiogroup" aria-label="Hype">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={heat === n} className={n <= heat ? "on" : ""} onClick={() => setHeat(n)} aria-label={`Hype ${n} von 5`}>
                        <Flame size={24} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            {type === "influencer" && (
              <>
                <label className="field"><span>Handle <span aria-hidden="true">*</span></span>
                  <input type="text" name="handle" value={f.handle} onChange={(e) => set("handle", e.target.value)} placeholder="@creator" required />
                </label>
                <label className="field"><span>Follower (ca.)</span>
                  <input type="text" name="follower" value={f.follower} onChange={(e) => set("follower", e.target.value)} placeholder="z. B. 120K" />
                </label>
                <label className="field full"><span>Nische</span>
                  <input type="text" name="nische" value={f.nische} onChange={(e) => set("nische", e.target.value)} placeholder="z. B. Beauty, Food, Gaming" />
                </label>
              </>
            )}
            {type === "collab" && (
              <>
                <label className="field"><span>Marke <span aria-hidden="true">*</span></span>
                  <input type="text" name="brand" value={f.brand} onChange={(e) => set("brand", e.target.value)} placeholder="z. B. Glowly" required />
                </label>
                <label className="field"><span>Creator</span>
                  <input type="text" name="creator" value={f.creator} onChange={(e) => set("creator", e.target.value)} placeholder="@creator" />
                </label>
                <label className="field"><span>Art der Kooperation</span>
                  <select name="art" value={f.art} onChange={(e) => set("art", e.target.value)}>
                    <option value="">Bitte wählen</option>
                    {COLLAB_KINDS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
                <label className="field"><span>Branche</span>
                  <input type="text" name="branche" value={f.branche} onChange={(e) => set("branche", e.target.value)} placeholder="z. B. Beauty, Food, Tech" />
                </label>
              </>
            )}

            <fieldset className="field full" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend style={{ padding: 0, marginBottom: 8 }}>Plattform(en) <span aria-hidden="true">*</span></legend>
              <div className="toggle-group">
                {PLATFORMS.map((p) => (
                  <label key={p.id} className="pill-toggle">
                    <input type="checkbox" name="platforms" value={p.id} checked={platforms.includes(p.id)}
                      onChange={(e) => setPlatforms((cur) => e.target.checked ? [...cur, p.id] : cur.filter((x) => x !== p.id))} />
                    <span><span className="check"><Check size={14} strokeWidth={3} aria-hidden="true" /></span>{p.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {type === "trend" && talents.length > 0 && (
              <div className="field full"><span>Passt zu unseren Talenten <span className="hint">· optional</span></span>
                <input type="search" placeholder="Talent suchen …" aria-label="Talent suchen" value={talentQuery} onChange={(e) => setTalentQuery(e.target.value)} />
                <div className="talent-pick">
                  {visibleTalents.map((t) => (
                    <label key={t.id} className="pill-toggle small">
                      <input type="checkbox" name="talents" value={t.id} checked={picked.includes(t.id)}
                        onChange={(e) => setPicked((cur) => e.target.checked ? [...cur, t.id] : cur.filter((x) => x !== t.id))} />
                      <span><span className="check"><Check size={13} strokeWidth={3} aria-hidden="true" /></span>{t.handle}</span>
                    </label>
                  ))}
                  {visibleTalents.length === 0 && <span className="small faint">Kein Talent mit diesem Namen.</span>}
                </div>
              </div>
            )}

            <label className="field full"><span>Link zum Post <span className="hint">· optional</span></span>
              <input type="url" name="link" value={f.link} onChange={(e) => set("link", e.target.value)} placeholder="https://…" />
            </label>
            <label className="field full"><span>Notiz – warum ist das relevant?</span>
              <textarea name="notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Was fällt dir auf? Für wen ist das spannend?" />
            </label>
          </div>
        </div>

        <div className="stack" style={{ alignContent: "start" }}>
          <div className="glass card">
            <div className="card-head">
              <h2>Screenshot</h2>
              {file && (
                <button type="button" className="btn sm plain" onClick={() => { setFile(null); setPreview(null); }}>
                  <X size={15} strokeWidth={2.25} aria-hidden="true" /> Entfernen
                </button>
              )}
            </div>
            <div
              className={`drop ${over ? "over" : ""} ${preview ? "has-img" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Screenshot hochladen"
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); } }}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); takeFile(e.dataTransfer.files?.[0]); }}
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Vorschau des Screenshots" />
              ) : (
                <>
                  <span className="drop-ico"><ImagePlus size={26} strokeWidth={1.5} aria-hidden="true" /></span>
                  <b>Screenshot hierher ziehen</b>
                  <span className="small muted">oder klicken – oder einfach <span className="kbd">⌘V</span> / <span className="kbd">Strg+V</span></span>
                </>
              )}
            </div>
            <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden
              onChange={(e) => takeFile(e.target.files?.[0])} />
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
              <button type="button" className="btn tinted lg block" onClick={runAi} disabled={!file || ai.busy || !aiOn}
                title={aiOn ? "" : "KI ist noch nicht eingerichtet"}>
                <Sparkles size={18} strokeWidth={1.9} aria-hidden="true" />
                {ai.busy ? "KI liest den Screenshot …" : "Mit KI ausfüllen"}
              </button>
              {ai.busy && <div className="skel" style={{ height: 6, borderRadius: 99 }} aria-hidden="true" />}
              {!aiOn && <div className="alert info small"><Info size={16} className="icon" aria-hidden="true" />Die KI-Hilfe ist noch nicht eingeschaltet – das Formular funktioniert trotzdem.</div>}
              {ai.msg && <div className="alert ok small" role="status"><CheckCircle2 size={16} className="icon" aria-hidden="true" />{ai.msg}</div>}
              {ai.err && <div className="alert err small" role="alert"><AlertCircle size={16} className="icon" aria-hidden="true" />{ai.err}</div>}
              <p className="small faint" style={{ textAlign: "center" }}>+10 Punkte pro Fund, +5 mit Screenshot</p>
            </div>
          </div>

          {state?.error && <div className="alert err" role="alert"><AlertCircle size={18} className="icon" aria-hidden="true" />{state.error}</div>}
          <button className="btn primary lg block" disabled={pending}>
            {pending ? "Speichere …" : <><Check size={20} strokeWidth={2.5} aria-hidden="true" /> Fund speichern</>}
          </button>
        </div>
      </div>
    </form>
  );
}
