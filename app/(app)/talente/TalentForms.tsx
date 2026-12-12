"use client";

import { useActionState } from "react";
import { addTalent, importTalents } from "@/app/actions";

export function TalentForms({ rosters }: { rosters: string[] }) {
  const [imp, importAction, importing] = useActionState(importTalents, undefined);
  const [add, addAction, adding] = useActionState(addTalent, undefined);
  return (
    <div className="grid two">
      <form action={importAction} className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <h2>Talente-Liste importieren (CSV)</h2>
        <p className="small muted">
          Spalten: <code>roster, handle</code> und optional <code>tiktok_follower, tiktok_views, instagram_follower, instagram_reel_views, youtube_follower, youtube_shorts_views, snapchat_follower</code>.
          Bestehende Talente werden aktualisiert.
        </p>
        <input type="file" name="csv" accept=".csv,text/csv" required />
        {imp?.error && <div className="alert err small">{imp.error}</div>}
        {imp?.ok && <div className="alert ok small">{imp.ok}</div>}
        <button className="btn" disabled={importing} style={{ alignSelf: "flex-start" }}>{importing ? "Importiere …" : "Importieren"}</button>
      </form>
      <form action={addAction} className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <h2>Einzelnes Talent hinzufügen</h2>
        <label className="field">Roster
          <input type="text" name="roster" list="rosters" defaultValue={rosters[0] ?? "LABS MGMT"} required />
          <datalist id="rosters">{rosters.map((r) => <option key={r} value={r} />)}</datalist>
        </label>
        <label className="field">Handle
          <input type="text" name="handle" placeholder="@talent" required />
        </label>
        {add?.error && <div className="alert err small">{add.error}</div>}
        {add?.ok && <div className="alert ok small">{add.ok}</div>}
        <button className="btn" disabled={adding} style={{ alignSelf: "flex-start" }}>Hinzufügen</button>
      </form>
    </div>
  );
}
