import { connection } from "next/server";
import { query } from "@/lib/db";
import { pickProfile } from "@/app/actions";
import { TEAMS, label } from "@/lib/constants";
import { AuthFrame } from "../AuthFrame";
import { NewProfileForm } from "./NewProfileForm";

export default async function StartPage() {
  await connection(); // immer frisch laden, nicht beim Bauen vorberechnen
  const people = await query<{ id: number; name: string; team: string }>("select id, name, team from users order by lower(name)");
  return (
    <AuthFrame>
      <div className="start">
        <h1>Wer bist du?</h1>
        <p className="muted">Damit deine Funde und Punkte dir zugeordnet werden. Kein Passwort nötig.</p>
        {people.length > 0 && (
          <div className="people">
            {people.map((p) => (
              <form key={p.id} action={pickProfile}>
                <input type="hidden" name="id" value={p.id} />
                <button className="person">
                  <span className="avatar">{p.name.slice(0, 1).toUpperCase()}</span>
                  <span>
                    <b>{p.name}</b>
                    <span className="small muted">{label(TEAMS, p.team)}</span>
                  </span>
                </button>
              </form>
            ))}
          </div>
        )}
        <NewProfileForm first={people.length === 0} />
      </div>
    </AuthFrame>
  );
}
