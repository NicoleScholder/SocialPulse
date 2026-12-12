"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/app/actions";
import { AuthFrame } from "../AuthFrame";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <AuthFrame>
      <form action={action}>
        <h1>Einloggen</h1>
        <p className="muted">Willkommen zurück! Was hast du heute entdeckt?</p>
        {state?.error && <div className="alert err">{state.error}</div>}
        <label className="field">
          E-Mail
          <input type="email" name="email" defaultValue={state?.values?.email} key={"email"+(state?.values?.email ?? "")} required autoComplete="email" />
        </label>
        <label className="field">
          Passwort
          <input type="password" name="password" required autoComplete="current-password" />
        </label>
        <button className="cta" disabled={pending}>{pending ? "Einen Moment …" : "Einloggen"}</button>
        <p className="small muted">
          Noch kein Konto? <Link href="/registrieren" style={{ textDecoration: "underline" }}>Mit Einladungscode registrieren</Link>
        </p>
      </form>
    </AuthFrame>
  );
}
