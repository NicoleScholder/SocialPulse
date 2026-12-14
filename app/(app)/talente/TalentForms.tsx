"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, FileUp, UserPlus } from "lucide-react";
import { addTalent, importTalents } from "@/app/actions";

export function TalentForms({ rosters }: { rosters: string[] }) {
  const [imp, importAction, importing] = useActionState(importTalents, undefined);
  const [add, addAction, adding] = useActionState(addTalent, undefined);
  return (
    <div className="grid halves">
      <form action={importAction} className="glass card stack" style={{ gap: 16 }}>
        <div className="card-head" style={{ marginBottom: 0 }}>
          <h2><FileUp size={18} strokeWidth={1.75} className="icon faint" aria-hidden="true" />Talente-Liste importieren</h2>
        </div>
        <p className="small muted">
          CSV mit den Spalten <code>roster</code>, <code>handle</code> und optional <code>tiktok_follower</code>, <code>tiktok_views</code>, <code>instagram_follower</code>, <code>instagram_reel_views</code>, <code>youtube_follower</code>, <code>youtube_shorts_views</code>, <code>snapchat_follower</code>.
          Bestehende Talente werden aktualisiert.
        </p>
        <input type="file" name="csv" accept=".csv,text/csv" required aria-label="CSV-Datei" />
        {imp?.error && <div className="alert err small" role="alert"><AlertCircle size={16} className="icon" aria-hidden="true" />{imp.error}</div>}
        {imp?.ok && <div className="alert ok small" role="status"><CheckCircle2 size={16} className="icon" aria-hidden="true" />{imp.ok}</div>}
        <button className="btn tinted" disabled={importing} style={{ alignSelf: "flex-start" }}>{importing ? "Importiere …" : "Importieren"}</button>
      </form>
      <form action={addAction} className="glass card stack" style={{ gap: 16 }}>
        <div className="card-head" style={{ marginBottom: 0 }}>
          <h2><UserPlus size={18} strokeWidth={1.75} className="icon faint" aria-hidden="true" />Einzelnes Talent hinzufügen</h2>
        </div>
        <label className="field"><span>Roster</span>
          <input type="text" name="roster" list="rosters" defaultValue={rosters[0] ?? "LABS MGMT"} required />
          <datalist id="rosters">{rosters.map((r) => <option key={r} value={r} />)}</datalist>
        </label>
        <label className="field"><span>Handle</span>
          <input type="text" name="handle" placeholder="@talent" required />
        </label>
        {add?.error && <div className="alert err small" role="alert"><AlertCircle size={16} className="icon" aria-hidden="true" />{add.error}</div>}
        {add?.ok && <div className="alert ok small" role="status"><CheckCircle2 size={16} className="icon" aria-hidden="true" />{add.ok}</div>}
        <button className="btn tinted" disabled={adding} style={{ alignSelf: "flex-start" }}>Hinzufügen</button>
      </form>
    </div>
  );
}
