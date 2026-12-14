"use client";

import { useActionState } from "react";
import { AlertCircle, ArrowRight } from "lucide-react";
import { createProfile } from "@/app/actions";
import { TEAMS } from "@/lib/constants";

export function NewProfileForm({ first }: { first: boolean }) {
  const [state, action, pending] = useActionState(createProfile, undefined);
  return (
    <form action={action} className="new-profile">
      <h3>{first ? "Leg dein Profil an" : "Neu hier?"}</h3>
      {state?.error && <div className="alert err small" role="alert"><AlertCircle size={16} className="icon" aria-hidden="true" />{state.error}</div>}
      <label className="field"><span>Dein Name</span>
        <input type="text" name="name" required maxLength={60} autoComplete="given-name"
          defaultValue={state?.values?.name} key={"n" + (state?.values?.name ?? "")} placeholder="z. B. Nicole" />
      </label>
      <label className="field"><span>Dein Team</span>
        <select name="team" required defaultValue={state?.values?.team ?? ""} key={"t" + (state?.values?.team ?? "")}>
          <option value="" disabled>Bitte wählen</option>
          {TEAMS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </label>
      <button className="btn primary lg block" disabled={pending}>
        {pending ? "Einen Moment …" : <>Los geht&apos;s <ArrowRight size={18} strokeWidth={2.25} aria-hidden="true" /></>}
      </button>
    </form>
  );
}
