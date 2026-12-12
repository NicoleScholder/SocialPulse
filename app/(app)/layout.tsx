import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { myStats, weeklyLeaderboard } from "@/lib/game";
import { switchProfile } from "@/app/actions";
import { Logo } from "@/components/Logo";
import { NavLinks } from "./NavLinks";

const DAILY_GOAL = 3;
const MEDALS = ["🥇", "🥈", "🥉"];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [stats, leaders] = await Promise.all([myStats(user.id), weeklyLeaderboard(5)]);
  const goal = Math.min(100, Math.round((stats.today / DAILY_GOAL) * 100));

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/"><Logo size={34} /></Link>
        <Link href="/erfassen" className="cta">+ Fund erfassen</Link>
        <NavLinks />

        <div className="side-card">
          <h2>Deine Woche</h2>
          <div className="score">
            <div>
              <div className="score-big">{stats.week}</div>
              <div className="small">Punkte</div>
            </div>
            <div className="streak" title="Tage in Folge mit mindestens einem Fund">
              🔥 {stats.streak} {stats.streak === 1 ? "Tag" : "Tage"}
            </div>
          </div>
          <div className="progress" aria-label="Tagesziel"><div style={{ width: `${goal}%` }} /></div>
          <div className="small" style={{ marginTop: 6 }}>
            {stats.today >= DAILY_GOAL ? "Tagesziel geschafft! 🎉" : `Tagesziel: ${stats.today} von ${DAILY_GOAL} Funden`}
          </div>
        </div>

        <div className="side-card">
          <h2>Rangliste dieser Woche</h2>
          <ol className="leader">
            {leaders.map((l, i) => (
              <li key={l.id} className={l.id === user.id ? "me" : ""}>
                <span className="rank">{l.points > 0 ? (MEDALS[i] ?? i + 1) : "·"}</span>
                <span>{l.name.split(" ")[0]}</span>
                <span className="pts">{l.points}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="me-row">
          <span>{user.name}</span>
          <form action={switchProfile}><button className="linkbtn">Nicht du? Wechseln</button></form>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
