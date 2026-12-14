import { connection } from "next/server";
import { ChevronRight } from "lucide-react";
import { query } from "@/lib/db";
import { pickProfile } from "@/app/actions";
import { TEAMS, label } from "@/lib/constants";
import { Avatar } from "@/components/glass";
import { AuthFrame } from "../AuthFrame";
import { NewProfileForm } from "./NewProfileForm";

export default async function StartPage() {
  await connection(); // immer frisch laden, nicht beim Bauen vorberechnen
  const people = await query<{ id: number; name: string; team: string }>("select id, name, team from users order by lower(name)");
  return (
    <AuthFrame>
      <div>
        <h2>Wer bist du?</h2>
        <p className="muted" style={{ marginTop: 8 }}>Damit deine Funde und Punkte dir zugeordnet werden. Kein Passwort nötig.</p>
      </div>
      {people.length > 0 && (
        <div className="people" role="list">
          {people.map((p) => (
            <form key={p.id} action={pickProfile} role="listitem">
              <input type="hidden" name="id" value={p.id} />
              <button className="person">
                <Avatar name={p.name} size="lg" />
                <span className="who">
                  <b>{p.name}</b>
                  <span className="small muted">{label(TEAMS, p.team)}</span>
                </span>
                <ChevronRight size={18} className="chev" aria-hidden="true" />
              </button>
            </form>
          ))}
        </div>
      )}
      <NewProfileForm first={people.length === 0} />
    </AuthFrame>
  );
}
