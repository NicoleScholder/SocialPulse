"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/app/actions";
import { TEAMS } from "@/lib/constants";
import { AuthFrame } from "../AuthFrame";

export default function RegisterPage() {
  const [state, action, pending] = useActionState(register, undefined);
  return (
    <AuthFrame>
      <form action={action}>
        <h1>Konto anlegen</h1>
        <p className="muted">Den Einladungscode bekommst du vom Team.</p>
        {state?.error && <div className="alert err">{state.error}</div>}
        <label className="field">
          Name
          <input type="text" name="name" defaultValue={state?.values?.name} key={"name"+(state?.values?.name ?? "")} required autoComplete="name" />
        </label>
        <label className="field">
          E-Mail
          <input type="email" name="email" defaultValue={state?.values?.email} key={"email"+(state?.values?.email ?? "")} required autoComplete="email" />
        </label>
        <label className="field">
          Passwort (mind. 8 Zeichen)
          <input type="password" name="password" required minLength={8} autoComplete="new-password" />
        </label>
        <label className="field">
          Dein Team
          <select name="team" required defaultValue={state?.values?.team ?? ""} key={"team"+(state?.values?.team ?? "")}>
            <option value="" disabled>Bitte wählen</option>
            {TEAMS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </label>
        <label className="field">
          Einladungscode
          <input type="text" name="invite" defaultValue={state?.values?.invite} key={"invite"+(state?.values?.invite ?? "")} required autoComplete="off" />
        </label>
        <button className="cta" disabled={pending}>{pending ? "Einen Moment …" : "Konto anlegen"}</button>
        <p className="small muted">
          Schon registriert? <Link href="/login" style={{ textDecoration: "underline" }}>Einloggen</Link>
        </p>
      </form>
    </AuthFrame>
  );
}
