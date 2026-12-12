"use client";

import { useActionState } from "react";
import { createProfile } from "@/app/actions";
import { TEAMS } from "@/lib/constants";

export function NewProfileForm({ first }: { first: boolean }) {
  const [state, action, pending] = useActionState(createProfile, undefined);
  return (
    <form action={action} className="new-profile">
      <h3>{first ? "Leg dein Profil an" : "Neu hier?"}</h3>
      {state?.error && <div className="alert err small">{state.error}</div>}
      <label className="field">
        Dein Name
        <input type="text" name="name" required maxLength={60} autoComplete="given-name"
          defaultValue={state?.values?.name} key={"n" + (state?.values?.name ?? "")} placeholder="z. B. Nicole" />
      </label>
      <label className="field">
        Dein Team
        <select name="team" required defaultValue={state?.values?.team ?? ""} key={"t" + (state?.values?.team ?? "")}>
          <option value="" disabled>Bitte wählen</option>
          {TEAMS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </label>
      <button className="cta" disabled={pending}>{pending ? "Einen Moment …" : "Los geht's"}</button>
    </form>
  );
}
