"use client";

import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from "react";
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

  return (
    <form action={submit}>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="heat" value={heat} />
      <input type="hidden" name="ai_filled" value={ai.used ? "1" : "0"} />

      <div className="type-tabs" role="radiogroup" aria-label="Was hast du gefunden?">
        {ENTRY_TYPES.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={type === t.id}
            className={`type-tab ${type === t.id ? "on" : ""}`} onClick={() => setType(t.id)}>
            <b>{t.label}</b>
            <span className="small muted">{t.hint}</span>
          </button>
        ))}
      </div>

      <div className="grid two">
        <div className="card">
          <div className="form-grid">
            {type === "trend" && (
              <>
                <label className="field full">Name des Trends *
                  <input type="text" name="title" value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="z. B. „Day in my life“ in 0,5x" required />
                </label>
                <label className="field">Art
                  <select name="format" value={f.format} onChange={(e) => set("format", e.target.value)}>
                    <option value="">Bitte wählen</option>
                    {TREND_FORMATS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
                <div className="field">Wie heiß ist der Trend?
                  <div className="heat-pick">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" className={n <= heat ? "on" : ""} onClick={() => setHeat(n)} aria-label={`Hype ${n} von 5`}>🔥</button>
                    ))}
                  </div>
                </div>
              </>
            )}
            {type === "influencer" && (
              <>
                <label className="field">Handle *
                  <input type="text" name="handle" value={f.handle} onChange={(e) => set("handle", e.target.value)} placeholder="@creator" required />
                </label>
                <label className="field">Follower (ca.)
                  <input type="text" name="follower" value={f.follower} onChange={(e) => set("follower", e.target.value)} placeholder="z. B. 120K" />
                </label>
                <label className="field full">Nische
                  <input type="text" name="nische" value={f.nische} onChange={(e) => set("nische", e.target.value)} placeholder="z. B. Beauty, Food, Gaming" />
                </label>
              </>
            )}
            {type === "collab" && (
              <>
                <label className="field">Marke *
                  <input type="text" name="brand" value={f.brand} onChange={(e) => set("brand", e.target.value)} placeholder="z. B. Glowly" required />
                </label>
                <label className="field">Creator
                  <input type="text" name="creator" value={f.creator} onChange={(e) => set("creator", e.target.value)} placeholder="@creator" />
                </label>
                <label className="field">Art der Kooperation
                  <select name="art" value={f.art} onChange={(e) => set("art", e.target.value)}>
                    <option value="">Bitte wählen</option>
                    {COLLAB_KINDS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
                <label className="field">Branche
                  <input type="text" name="branche" value={f.branche} onChange={(e) => set("branche", e.target.value)} placeholder="z. B. Beauty, Food, Tech" />
                </label>
              </>
            )}

            <div className="field full">Plattform(en) *
              <div className="toggle-group">
                {PLATFORMS.map((p) => (
                  <label key={p.id} className="toggle">
                    <input type="checkbox" name="platforms" value={p.id} checked={platforms.includes(p.id)}
                      onChange={(e) => setPlatforms((cur) => e.target.checked ? [...cur, p.id] : cur.filter((x) => x !== p.id))} />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {type === "trend" && talents.length > 0 && (
              <div className="field full">Passt zu unseren Talenten (optional)
                <input type="search" placeholder="Talent suchen …" value={talentQuery} onChange={(e) => setTalentQuery(e.target.value)} />
                <div className="talent-pick">
                  {visibleTalents.map((t) => (
                    <label key={t.id} className="toggle">
                      <input type="checkbox" name="talents" value={t.id} checked={picked.includes(t.id)}
                        onChange={(e) => setPicked((cur) => e.target.checked ? [...cur, t.id] : cur.filter((x) => x !== t.id))} />
                      <span>{t.handle}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <label className="field full">Link zum Post (optional)
              <input type="url" name="link" value={f.link} onChange={(e) => set("link", e.target.value)} placeholder="https://…" />
            </label>
            <label className="field full">Notiz / Warum ist das relevant?
              <textarea name="notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Was fällt dir auf? Für wen ist das spannend?" />
            </label>
          </div>
        </div>

        <div className="grid" style={{ alignContent: "start" }}>
          <div className="card">
            <div className="card-head"><h2>Screenshot</h2>{file && <button type="button" className="btn" onClick={() => { setFile(null); setPreview(null); }}>Entfernen</button>}</div>
            <div
              className={`drop ${over ? "over" : ""}`}
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); takeFile(e.dataTransfer.files?.[0]); }}
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Vorschau des Screenshots" />
              ) : (
                <>
                  <div style={{ fontSize: 32 }}>🖼️</div>
                  <b>Screenshot hierher ziehen</b>
                  <span className="small muted">oder klicken – oder einfach mit ⌘V / Strg+V einfügen</span>
                </>
              )}
            </div>
            <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden
              onChange={(e) => takeFile(e.target.files?.[0])} />
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
              <button type="button" className="btn blue" onClick={runAi} disabled={!file || ai.busy || !aiOn}
                title={aiOn ? "" : "KI ist noch nicht eingerichtet"}>
                {ai.busy ? "KI liest den Screenshot …" : "✨ Mit KI ausfüllen"}
              </button>
              {!aiOn && <div className="alert info small">Die KI-Hilfe ist noch nicht eingeschaltet – das Formular funktioniert trotzdem.</div>}
              {ai.msg && <div className="alert ok small">{ai.msg}</div>}
              {ai.err && <div className="alert err small">{ai.err}</div>}
              <p className="small muted">+10 Punkte pro Fund, +5 mit Screenshot.</p>
            </div>
          </div>

          {state?.error && <div className="alert err">{state.error}</div>}
          <button className="cta" disabled={pending}>{pending ? "Speichere …" : "Fund speichern"}</button>
        </div>
      </div>
    </form>
  );
}
